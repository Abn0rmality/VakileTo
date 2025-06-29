from rest_framework.views import Response, APIView
from rest_framework.generics import RetrieveUpdateDestroyAPIView, RetrieveAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from permissions import HasOTPData, IsNotAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from .serializers import UserRegisterSerializer, ClientProfileSerializer, LawyerProfileSerializer, LawyerPublicSerializer
from utils import setup_otp_code
from accounts.models import User, LawyerProfile, ClientProfile



class UserRegisterView(APIView):
    serializer_class = UserRegisterSerializer
    permission_classes = (IsNotAuthenticated,)

    def post(self, request):
        serializer = self.serializer_class(data=request.POST)
        if serializer.is_valid():
            request.session["user"] = serializer.validated_data
            request.session["auth_action"] = "register"
            otp = setup_otp_code(request)
            # sms service goes here.
            return Response({"temp_msg": f"{otp}"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



class LoginView(APIView):
    permission_classes = (IsNotAuthenticated,)

    def post(self, request):
        phone = request.data.get("phone_num")
        if not phone:
            return Response({"detail": "Phone number is required."}, status=400)

        try:
            user = User.objects.get(phone_num=phone)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=404)

        otp = setup_otp_code(request)
        request.session["otp"] = otp
        request.session["phone_num"] = phone
        request.session["auth_action"] = "login"
        # Send SMS here...
        print(f"[DEBUG] OTP for {phone} is {otp}")
        return Response({"detail": f"OTP sent successfully: {otp}"}, status=200)




class OtpConfirmView(APIView):
    permission_classes = [HasOTPData,]

    def post(self, request):
        action = request.session.get("auth_action")
        otp, code = str(request.session.get("otp")), str(request.POST.get("code"))

        # registration otp check
        if action == "register":
            user_data = request.session.get("user")
            if not code:
                return Response({"message": "Code parameter cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)
            if code == otp:
                if user_data["is_lawyer"] is True:
                    User.objects.create_lawyer(**user_data)
                else:
                    User.objects.create_user(**user_data)
                del request.session["otp"]
                del request.session["user"]
                return Response(user_data, status=status.HTTP_201_CREATED)
            return Response({"message": "Code does not match otp."}, status=status.HTTP_400_BAD_REQUEST)

        # login otp check
        if action == "login":
            phone = request.session.get("phone_num")
            if not (code and otp and phone):
                return Response({"detail": "Session expired or invalid."}, status=400)
            if str(code) != str(otp):
                return Response({"detail": "Incorrect OTP."}, status=400)
            try:
                user = User.objects.get(phone_num=phone)
            except User.DoesNotExist:
                return Response({"detail": "User does not exist."}, status=404)
            refresh = RefreshToken.for_user(user)
            request.session.flush()

            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }, status=200)

        return Response({"message":"No sessions found, please retry registration process."}, status=status.HTTP_400_BAD_REQUEST)



class LawyerProfileListView(ListAPIView):
    queryset = LawyerProfile.objects.all()
    serializer_class = LawyerPublicSerializer


class LawyerProfileDetailView(RetrieveAPIView):
    queryset = LawyerProfile.objects.all()
    serializer_class = LawyerPublicSerializer
    lookup_field = "id"  # or 'pk' or 'license_number' depending on your URL


class MyProfileView(RetrieveUpdateDestroyAPIView):
    """
    View to retrieve & update the currently authenticated user's own profile.
    """
    permission_classes = [IsAuthenticated,]

    def get_object(self):
        user = self.request.user
        if user.is_lawyer:
            return user.lawyer_profile
        else:
            return user.client_profile

    def get_serializer_class(self):
        user = self.request.user
        return LawyerProfileSerializer if user.is_lawyer else ClientProfileSerializer

    def destroy(self, request, *args, **kwargs):
        profile = self.get_object()
        user = profile.user
        profile.delete()
        user.delete()
        return Response({"detail": "User and profile deleted."}, status=status.HTTP_204_NO_CONTENT)