# serializers.py
from rest_framework import serializers
from .models import Article
from .models import Ticket
from django.utils.timezone import now

class ArticleSerializer(serializers.ModelSerializer):
    author = serializers.StringRelatedField()  # نمایش نام کاربری نویسنده

    class Meta:
        model = Article
        fields = ['id', 'title', 'body', 'author', 'created_at', 'updated_at']





class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ["id", "client", "lawyer", "status", "accepted_by_lawyer", "created_at", "expires_at"]
        read_only_fields = ["id", "created_at", "accepted_by_lawyer", "status", "expires_at"]


