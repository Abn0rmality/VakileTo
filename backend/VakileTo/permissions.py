from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsNotAuthenticated(BasePermission):
    message = "You cannot perform this action. You are already authenticated."
    def has_permission(self, request, view):
        return False if request.user.is_authenticated else True


class SessionPermission(BasePermission):
    message = "You did not attempt at registration."
    def has_permission(self, request, view):
        return True if request.session.get("user") and request.session.get("otp") else False