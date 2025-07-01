from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import CreateAPIView
from .models import Ticket
from .serializers import TicketSerializer
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import reverse, get_object_or_404
from rest_framework import status
from rest_framework.exceptions import ValidationError, PermissionDenied
from accounts.models import User, LawyerProfile, ClientProfile
from permissions import CanCreateTicketPermission



class HomeView(APIView):

    def get(self, request):
        return Response({"message":"hello"})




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