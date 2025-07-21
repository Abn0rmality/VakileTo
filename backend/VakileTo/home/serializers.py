from rest_framework import serializers
from .models import Ticket, Notifications, Article, Project, Rating
from iranian_cities.models import County, Province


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



class CountySerializer(serializers.ModelSerializer):
    """Serializer for listing counties with their basic details."""
    class Meta:
        model = County
        fields = ("id", "name", "province")


class ProvinceWithCountiesSerializer(serializers.ModelSerializer):
    """Serializer for listing provinces along with their counties."""
    counties = CountySerializer(many=True, read_only=True)
    class Meta:
        model = Province
        fields = ("id", "name", "counties")



class RatingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rating
        fields = ["score", "review"]
        read_only_fields = ["project"]

    def validate_score(self, value):
        if not (1 <= value <= 5):
            raise serializers.ValidationError("Score must be between 1 and 5.")
        return value



class ProjectListSerializer(serializers.ModelSerializer):
    lawyer = serializers.StringRelatedField()
    client = serializers.StringRelatedField()
    closed_phase = serializers.CharField(source="get_closed_phase_display")

    class Meta:
        model = Project
        fields = ["id", "lawyer", "client", "closed_phase", "created_at"]