from rest_framework import serializers
from .models import Ticket
from django.utils.timezone import now


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ["id", "client", "lawyer", "status", "accepted_by_lawyer", "created_at", "expires_at"]
        read_only_fields = ["id", "created_at", "accepted_by_lawyer", "status", "expires_at"]

