from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import CreateAPIView
from .models import Ticket
from .serializers import TicketSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from utils.permissions import CanCreateTicketPermission, IsTicketParticipant
from django.shortcuts import get_object_or_404
from utils.redis_messaging import redis_messenger
from utils.helpers import get_until_time



class TicketCreateView(CreateAPIView):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated, CanCreateTicketPermission]

    def create(self, request, *args, **kwargs):
        mutable_data = request.data.copy()
        mutable_data["client"] = request.client_profile.id
        mutable_data["lawyer"] = request.lawyer_profile.id
        serializer = self.get_serializer(data=mutable_data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)



class TicketMessageView(APIView):
    permission_classes = [IsAuthenticated, IsTicketParticipant]

    def get_object(self, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)
        self.check_object_permissions(self.request, ticket)
        return ticket

    def get(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        messages = redis_messenger.get_messages(ticket_id)
        results = {"message_count": redis_messenger.count_messages(ticket_id), "valid_until": get_until_time(ticket), "messages": messages}
        return Response(results)

    def post(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        text = request.data.get("text")
        if not text:
            return Response({"detail": "Message text is required."}, status=status.HTTP_400_BAD_REQUEST)
        redis_messenger.add_message(ticket_id, request, text)
        return Response({"detail": "Message sent."}, status=status.HTTP_201_CREATED)