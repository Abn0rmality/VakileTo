from rest_framework import serializers
from .models import Article
from .models import Ticket, Notifications
from django.utils.timezone import now

class ArticleSerializer(serializers.ModelSerializer):
    author = serializers.StringRelatedField()

    class Meta:
        model = Article
        fields = ['id', 'title', 'body', 'author', 'created_at', 'updated_at']



class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ["id", "client", "lawyer", "status", "phase", "accepted_by_lawyer", "created_at", "expires_at"]
        read_only_fields = ["id", "created_at", "accepted_by_lawyer", "status", "phase", "expires_at"]


class TicketListSerializer(serializers.ModelSerializer):
    client = serializers.StringRelatedField()
    lawyer = serializers.StringRelatedField()
    class Meta:
        model = Ticket
        fields = ["id", "client", "lawyer", "status", "phase", "accepted_by_lawyer", "created_at", "expires_at"]
        read_only_fields = ["id", "created_at", "accepted_by_lawyer", "status", "phase", "expires_at"]



class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notifications
        fields = ['id', 'desc', 'created']



class StateCitySerializer(serializers.Serializer):
    def to_representation(self, instance):
        """
        Custom representation:
        Groups cities under their states.
        """
        data = {}
        for state in instance:
            city_names = [city.name for city in state.cities.all()]
            data[state.name] = city_names
        return data
