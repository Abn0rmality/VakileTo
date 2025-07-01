from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from rest_framework import status
from .models import Article
from .serializers import ArticleSerializer
from rest_framework.generics import CreateAPIView, ListAPIView
from .models import Ticket, TicketAttachment
from .serializers import TicketSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from utils.permissions import CanCreateTicketPermission, IsTicketParticipant
from django.shortcuts import get_object_or_404
from utils.redis_messaging import redis_messenger
from django.db import models




class TicketCreateView(CreateAPIView):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated, CanCreateTicketPermission]


    def get(self, request):
        return Response({"message":"hello"})


class ArticleListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        articles = Article.objects.all()
        serializer = ArticleSerializer(articles, many=True)
        return Response(serializer.data)

class ArticleDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        try:
            article = Article.objects.get(pk=pk)
        except Article.DoesNotExist:
            return Response({"error": "Article not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = ArticleSerializer(article)
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        mutable_data = request.data.copy()
        mutable_data["client"] = request.client_profile.id
        mutable_data["lawyer"] = request.lawyer_profile.id
        serializer = self.get_serializer(data=mutable_data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)




class MyTicketsView(ListAPIView):
    serializer_class = TicketSerializer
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
            redis_messenger.add_message(ticket_id, request, text)
        return Response({"detail": "Message sent."}, status=status.HTTP_201_CREATED)

    def delete(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the lawyer can delete this ticket."}, status=status.HTTP_403_FORBIDDEN)
        redis_messenger.delete_ticket_data(ticket_id)
        ticket.delete()
        return Response({"detail": "Ticket and related data deleted."}, status=status.HTTP_204_NO_CONTENT)

