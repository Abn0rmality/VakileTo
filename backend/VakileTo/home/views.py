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
    Returns a list of all articles. Only accessible to admin users.
    """
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer
    permission_classes = [IsAdminUser]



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
            return Response({"detail": "This ticket has been expired."}, status=status.HTTP_410_GONE)
        text = request.data.get("text")
        file = request.FILES.get("file")
        if not text and not file:
            return Response({"detail": "Message text or file is required."}, status=status.HTTP_400_BAD_REQUEST)
        if file:
            try:
                redis_messenger.check_attachment_limit(ticket_id)
                TicketAttachment.objects.create(ticket=ticket, sender=request.user, file=file)
            except ValueError as e:
                return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        if text:
            notify_client_if_first_lawyer_reply(ticket, request.user)
            redis_messenger.add_message(ticket_id, request, text)

        return Response({"detail": "Message sent."}, status=status.HTTP_201_CREATED)

    def delete(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the lawyer can delete this ticket."}, status=status.HTTP_403_FORBIDDEN)
        redis_messenger.delete_ticket_data(ticket_id)
        ticket.delete()
        return Response({"detail": "Ticket and related data deleted."}, status=status.HTTP_204_NO_CONTENT)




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