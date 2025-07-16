from rest_framework.permissions import BasePermission, SAFE_METHODS
from rest_framework.exceptions import ValidationError
from django.shortcuts import get_object_or_404
from home.models import Ticket
from accounts.models import LawyerProfile
from rest_framework.exceptions import PermissionDenied



class IsNotAuthenticated(BasePermission):
    message = "You cannot perform this action. You are already authenticated."
    def has_permission(self, request, view):
        return False if request.user.is_authenticated else True



class HasOTPData(BasePermission):
    message = "No OTP session found. Please try again."

    def has_permission(self, request, view):
        if (
            request.session.get("otp") and
            request.session.get("auth_action") and
            (
                request.session.get("user") or
                request.session.get("phone_num")
            )
        ):
            return True
        print("AAAAAAAAAAAAAA")
        raise PermissionDenied(detail=self.message)




class CanCreateTicketPermission(BasePermission):
    message = "You are not allowed to create a ticket."

    def has_permission(self, request, view):
        if request.user.is_lawyer:
            self.message = "Lawyers cannot create tickets."
            return False

        lawyer_id = request.data.get("id")
        if not lawyer_id:
            raise ValidationError({"id": "This field is required."})

        try:
            client = request.user.client_profile
        except:
            raise ValidationError("Client profile not found.")

        lawyer = get_object_or_404(LawyerProfile, id=lawyer_id)

        # Check for existing open ticket
        if Ticket.objects.filter(client=client, lawyer=lawyer, status="open").exists():
            raise ValidationError("You already have an active ticket with this lawyer.")

        request.lawyer_profile = lawyer
        request.client_profile = client

        return True


class IsTicketParticipant(BasePermission):
    def has_permission(self, request, view):
        return True  # Let `has_object_permission` handle the real check

    def has_object_permission(self, request, view, obj):
        user_profile = getattr(request.user, "client_profile", None) or getattr(request.user, "lawyer_profile", None)
        return user_profile == obj.client or user_profile == obj.lawyer



class AcceptedByLawyerPermission(BasePermission):
    message = "This ticket has not been approved by the lawyer yet."

    def has_object_permission(self, request, view, obj):
        if not request.user.is_lawyer:
            return obj.accepted_by_lawyer
        return True