from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from .signals import notify_client_if_first_lawyer_reply
from .serializers import ArticleSerializer, TicketSerializer, TicketListSerializer, StateCitySerializer
from accounts.serializers import FieldCategory, FieldCategorySerializer
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView
from .models import Ticket, TicketAttachment, Article
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from utils.permissions import CanCreateTicketPermission, IsTicketParticipant
from utils.helpers import TicketStatusChoices
from django.shortcuts import get_object_or_404
from utils.redis_messaging import redis_messenger
from django.core.cache import cache
from accounts.models import State



class TicketCreateView(CreateAPIView):
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated, CanCreateTicketPermission]

    def create(self, request, *args, **kwargs):
        mutable_data = request.data.copy()
        mutable_data["client"] = request.client_profile.id # from permission middleware
        mutable_data["lawyer"] = request.lawyer_profile.id # from permission middleware
        mutable_data.pop("expires_at", None)
        serializer = self.get_serializer(data=mutable_data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data, status=201)



class ArticleListView(ListAPIView):
    """
    Returns a list of all articles.
    """
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer



class ArticleDetailView(RetrieveAPIView):
    """
    Retrieve the detail of a single article by its ID.
    """
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer
    lookup_field = "pk"




class MyTicketsView(ListAPIView):
    serializer_class = TicketListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        client_profile = getattr(user, "client_profile", None)
        lawyer_profile = getattr(user, "lawyer_profile", None)

        if client_profile:
            return Ticket.objects.filter(client=client_profile)

        if lawyer_profile:
            return Ticket.objects.filter(lawyer=lawyer_profile)

        return Ticket.objects.none()


class TicketMessageView(APIView):
    permission_classes = [IsAuthenticated, IsTicketParticipant]

    def get_object(self, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)
        self.check_object_permissions(self.request, ticket)
        return ticket

    def get(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        results = redis_messenger.get_results(ticket)
        return Response(results)

    def post(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        if not ticket.is_active():
            return Response({"detail": "This ticket has expired."}, status=status.HTTP_410_GONE)

        text = request.data.get("text")
        file = request.FILES.get("file")

        if not text and not file:
            return Response({"detail": "Message text or file is required."}, status=status.HTTP_400_BAD_REQUEST)

        user = request.user
        phase = ticket.phase

        # Phase: FREE_CHAT
        if phase == "FREE_CHAT":
            if redis_messenger.has_user_sent_message(ticket.id, user.id):
                return Response({"detail": "You have already sent a message in this ticket."}, status=status.HTTP_403_FORBIDDEN)
            if file:
                return Response({"detail": "File uploads are not allowed in this phase."}, status=status.HTTP_403_FORBIDDEN)

        # Phase: LEGAL_ADVICE
        elif phase == "LEGAL_ADVICE":
            if file:
                return Response({"detail": "File uploads are not allowed in this phase."}, status=status.HTTP_403_FORBIDDEN)

        # Phase: DOCUMENT_REVIEW
        elif phase == "DOCUMENT_REVIEW":
            if file:
                if not user.is_lawyer:
                    try:
                        redis_messenger.check_attachment_limit(ticket_id)
                        TicketAttachment.objects.create(ticket=ticket, sender=user, file=file)
                    except ValueError as e:
                        return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
                else:
                    return Response({"detail": "Only the client can upload files in this phase."}, status=status.HTTP_403_FORBIDDEN)

        # Handle Text Message
        if text:
            if user.is_lawyer and not redis_messenger.has_lawyer_notified(ticket_id):
                if redis_messenger.is_first_lawyer_reply(ticket_id, user):
                    notify_client_if_first_lawyer_reply(ticket, user)
            redis_messenger.add_message(ticket_id, request, text)

        return Response({"detail": "Message sent successfully."}, status=status.HTTP_201_CREATED)

    def delete(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the lawyer can delete this ticket."}, status=status.HTTP_403_FORBIDDEN)

        redis_messenger.delete_ticket_data(ticket_id)
        ticket.delete()
        return Response({"detail": "Ticket and related data have been deleted."}, status=status.HTTP_204_NO_CONTENT)



class AdvanceTicketPhaseView(APIView):
    """
    AdvanceTicketPhaseView lets the lawyer move the ticket to the next logical phase.
    Only allowed if the client has completed required payment (mocked for now).
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)

        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the assigned lawyer can advance the ticket phase."}, status=403)

        if ticket.phase == "FREE_CHAT":
            if not ticket.paid_for_advice:
                return Response({"detail": "Client has not paid for legal advice yet."}, status=403)
            ticket.phase = "LEGAL_ADVICE"

        elif ticket.phase == "LEGAL_ADVICE":
            if not ticket.paid_for_document:
                return Response({"detail": "Client has not paid for document review yet."}, status=403)
            ticket.phase = "DOCUMENT_REVIEW"

        else:
            return Response({"detail": "Ticket is already at the final phase."}, status=400)

        ticket.save()
        return Response({"detail": f"Ticket phase advanced to {ticket.phase}."})



class UpdateTicketStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)

        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the assigned lawyer can change the ticket status."}, status=403)

        new_status = request.data.get("status")
        valid_statuses = dict(TicketStatusChoices).keys()

        if new_status not in valid_statuses:
            return Response({"detail": "Invalid status."}, status=400)

        ticket.status = new_status
        ticket.save()
        return Response({"detail": f"Ticket status updated to {ticket.status}."})



class StateCityGroupedView(APIView):
    """
    Returns a dictionary where keys are state names and values are lists of their cities.
    Data is cached permanently after the first request.
    """
    CACHE_KEY = "state_city_grouped"

    def get(self, request):
        data = cache.get(self.CACHE_KEY)
        if not data:
            states = State.objects.prefetch_related("cities").all()
            serializer = StateCitySerializer(instance=states)
            data = serializer.data
            cache.set(self.CACHE_KEY, data, timeout=None)
        return Response(data)



class FieldGroupedView(APIView):
    """
    Returns a dictionary of all available fields.
    """
    CACHE_KEY = "field_grouped"

    def get(self, request):
        data = cache.get(self.CACHE_KEY)
        if not data:
            fields = FieldCategory.objects.all()
            serializer = FieldCategorySerializer(instance=fields, many=True)
            data = serializer.data
            cache.set(self.CACHE_KEY, data, timeout=None)
        return Response(data)