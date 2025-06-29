from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsNotAuthenticated(BasePermission):
    message = "You cannot perform this action. You are already authenticated."
    def has_permission(self, request, view):
        return False if request.user.is_authenticated else True


class HasOTPData(BasePermission):
    message = "No OTP session found. Please try again."

    def has_permission(self, request, view):
        return (
            request.session.get("otp") and
            request.session.get("auth_action") and
            (
                request.session.get("user") or
                request.session.get("phone_num")
            )
        )