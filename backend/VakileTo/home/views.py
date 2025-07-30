from rest_framework.views import APIView
from rest_framework.response import Response
from .signals import notify_client_if_first_lawyer_reply
from .serializers import ArticleSerializer, TicketSerializer, TicketListSerializer, ProvinceWithCountiesSerializer
from .serializers import RatingCreateSerializer, ProjectListSerializer
from accounts.serializers import FieldCategory, FieldCategorySerializer
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView
from .models import Ticket, TicketAttachment, Article, Project, Rating
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from utils.permissions import CanCreateTicketPermission, IsTicketParticipant, AcceptedByLawyerPermission
from utils.helpers import TicketStatusChoices
from django.shortcuts import get_object_or_404
from utils.redis_messaging import redis_messenger
from django.core.cache import cache
from iranian_cities.models import Province



class TicketCreateView(CreateAPIView):
    """
        Creates a new ticket between a client and a lawyer.
        Client and lawyer IDs are extracted from the authenticated user session.
    """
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
    """
        Returns the authenticated user's tickets (either as a client or a lawyer).
    """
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
    """
      Handles sending and retrieving messages within a ticket thread.

      - GET: Returns all messages and attachments for a ticket.
      - POST: Sends a message or uploads a file (based on phase & permissions).
      - DELETE: Deletes the ticket (only lawyer allowed).
    """
    permission_classes = [IsAuthenticated, IsTicketParticipant, AcceptedByLawyerPermission]
    serializer_class = TicketSerializer

    def get_object(self, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)
        # Auto-accept by lawyer when opened
        if self.request.user.is_lawyer and ticket.lawyer == self.request.user.lawyer_profile:
            if not ticket.accepted_by_lawyer:
                ticket.accepted_by_lawyer = True
                ticket.status = "open"
                ticket.save(update_fields=["accepted_by_lawyer", "status"]) # avoid mass transaction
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
    Allows the assigned client to advance the ticket to the next phase by paying:
    Free Chat → Legal Advice → Document Review. Requires mocked payment flags.
    """
    permission_classes = [IsAuthenticated, AcceptedByLawyerPermission]

    def post(self, request, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)

        if getattr(request.user, "client_profile", None) != ticket.client:
            return Response({"detail": "Only the assigned client can advance the ticket phase by paying."}, status=403)

        if ticket.phase == "FREE_CHAT":
            if ticket.paid_for_advice:
                return Response({"detail": "Already paid for legal advice."}, status=400)
            ticket.paid_for_advice = True
            ticket.phase = "LEGAL_ADVICE"

        elif ticket.phase == "LEGAL_ADVICE":
            if ticket.paid_for_document:
                return Response({"detail": "Already paid for document review."}, status=400)
            ticket.paid_for_document = True
            ticket.phase = "DOCUMENT_REVIEW"

        else:
            return Response({"detail": "Ticket is already at the final phase."}, status=400)

        ticket.save()
        return Response({"detail": f"Phase advanced to {ticket.phase}. Payment registered."})



class UpdateTicketStatusView(APIView):
    """
        Allows the assigned lawyer to update the ticket status
        (open, closed, expired, agreement).
    """
    permission_classes = [IsAuthenticated, AcceptedByLawyerPermission]

    def post(self, request, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)

        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the assigned lawyer can change the ticket status."}, status=403)

        new_status = request.data.get("status")
        valid_statuses = dict(TicketStatusChoices).keys()

        if new_status not in valid_statuses:
            return Response({"detail": "Invalid status."}, status=400)

        if new_status == "closed":
            if ticket.phase != "FREE_CHAT":
                Project.objects.create(
                    client=ticket.client,
                    lawyer=ticket.lawyer,
                    closed_phase=ticket.phase,
                    ticket_id=ticket.id,
                )
            ticket.delete()
            return Response({"detail": "Ticket closed and archived into a project."})

        ticket.status = new_status
        ticket.save()
        return Response({"detail": f"Ticket status updated to {ticket.status}."})



class StateCityGroupedView(APIView):
    """
    Returns a dictionary where keys are state names and values are lists of their cities.
    Data is cached permanently after the first request.
    """
    CACHE_KEY = "state_city_grouped"
    serializer_class = ProvinceWithCountiesSerializer

    def get(self, request):
        data = cache.get(self.CACHE_KEY)
        if not data:
            queryset = Province.objects.prefetch_related("counties").all()
            serializer = ProvinceWithCountiesSerializer(instance=queryset, many=True)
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



class CreateRatingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, project_id):
        project = get_object_or_404(Project, id=project_id)

        # Ensure only the correct client can rate
        if project.client.user != request.user:
            return Response({"detail": "You are not authorized to rate this project."}, status=403)

        # Ensure only one rating per project
        if Rating.objects.filter(project=project).exists():
            return Response({"detail": "This project has already been rated."}, status=400)

        serializer = RatingCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(project=project)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)



class ProjectListView(APIView):
    """
    Returns a list of projects for the authenticated user,
    either as a client or a lawyer.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        if hasattr(user, "client_profile"):
            projects = Project.objects.filter(client=user.client_profile)
        elif hasattr(user, "lawyer_profile"):
            projects = Project.objects.filter(lawyer=user.lawyer_profile)
        else:
            return Response({"detail": "User profile not associated with a role."}, status=400)

        serializer = ProjectListSerializer(projects, many=True)
        return Response(serializer.data)