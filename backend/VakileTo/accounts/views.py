from rest_framework.views import Response, APIView
from rest_framework.generics import RetrieveUpdateAPIView, RetrieveAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated
from utils.permissions import HasOTPData, IsNotAuthenticated
from utils.paginations import LawyerProfilePagination
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from .serializers import UserRegisterSerializer, ClientProfileSerializer, LawyerProfileSerializer, LawyerPublicSerializer, LawyerDetailedSerializer
from utils.helpers import store_otp, delete_otp, get_otp_data
from accounts.models import User, LawyerProfile, FieldCategory
from django.db.models import Q
import random
from django.shortcuts import get_object_or_404




class UserRegisterView(APIView):
    """
    UserRegisterView handles the initial step of user registration.
    This class contains the following methods:
    - `post`: Validates user data, stores it in session, and sends an OTP for phone verification.
    """
    serializer_class = UserRegisterSerializer
    permission_classes = (IsNotAuthenticated,)

    def post(self, request):
        print(request.user.is_authenticated)
        serializer = self.serializer_class(data=request.POST)
        if serializer.is_valid():
            phone = serializer.validated_data["phone_num"]
            otp = str(random.randint(100000, 999999))
            store_otp(phone, otp, "register", serializer.validated_data)
            print(f"[DEBUG] OTP for {phone}: {otp}")
            return Response({"detail": f"OTP sent successfully. {otp}"}, status=201)
        return Response(serializer.errors, status=400)



class LoginView(APIView):
    """
    LoginView handles the start of the login process using a phone number.
    This class contains the following methods:
    - `post`: Sends an OTP to the phone number for login verification.
    """
    permission_classes = (IsNotAuthenticated,)

    def post(self, request):
        phone = request.data.get("phone_num")
        if not phone:
            return Response({"detail": "Phone number is required."}, status=400)

        user = get_object_or_404(User, phone_num=phone)
        otp = str(random.randint(100000, 999999))
        store_otp(phone, otp, "login")
        print(f"[DEBUG] OTP for {phone}: {otp}")
        return Response({"detail": f"OTP sent successfully.{otp}"}, status=200)



class OtpConfirmView(APIView):
    """
    OtpConfirmView finalizes either user registration or login using OTP.
    This class contains the following methods:
    - `post`: Validates OTP and either creates a new user or returns access tokens.
    """

    def post(self, request):
        phone = request.data.get("phone_num")
        code = str(request.data.get("code"))
        otp_data = get_otp_data(phone)

        if not otp_data:
            return Response({"detail": "OTP expired or not found."}, status=400)

        print(code)

        if code != otp_data["otp"]:
            return Response({"detail": "Incorrect OTP."}, status=400)

        action = otp_data["action"]

        if action == "register":
            user_data = otp_data["user_data"]
            if user_data["is_lawyer"]:
                user = User.objects.create_lawyer(**user_data)
            else:
                user = User.objects.create_user(**user_data)

        elif action == "login":
            user = get_object_or_404(User, phone_num=phone)

        else:
            return Response({"detail": "Invalid OTP action."}, status=400)

        refresh = RefreshToken.for_user(user)
        delete_otp(phone)

        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }, status=200)




class LawyerProfileListView(ListAPIView):
    """
    LawyerProfileListView lists all public lawyer profiles with search & filter options.
    - `county`: filter by county name (partial match)
    - `province`: filter by province name (partial match)
    - `field`: filter by field name (partial match)
    - `name`: filter by lawyer first or last name
    - `experience`: range filter like "0-1", "2-5"
    - `sort`: set to 'rating' to sort by average rating descending
    """
    serializer_class = LawyerPublicSerializer
    pagination_class = LawyerProfilePagination

    def get_queryset(self):
        queryset = LawyerProfile.objects.select_related("user", "county__province").prefetch_related("fields").all()
        request = self.request

        county = request.GET.get("county")
        province = request.GET.get("province")
        field = request.GET.get("field")
        name = request.GET.get("name")
        experience = request.GET.get("experience")
        sort = request.GET.get("sort")

        if county:
            queryset = queryset.filter(county__name__icontains=county)

        if province:
            queryset = queryset.filter(county__province__name__icontains=province)

        if field:
            queryset = queryset.filter(fields__name__icontains=field)

        if name:
            queryset = queryset.filter(
                Q(user__first_name__icontains=name) | Q(user__last_name__icontains=name)
            )

        if experience:
            try:
                min_exp, max_exp = map(int, experience.split("-"))
                queryset = queryset.filter(years_of_experience__gte=min_exp, years_of_experience__lt=max_exp)
            except ValueError:
                pass

        if sort == "rating":
            queryset = queryset.order_by("-average_rating")

        return queryset.distinct()


class LawyerProfileDetailView(RetrieveAPIView):
    """
    LawyerProfileDetailView returns the public details of a specific lawyer.
    This class contains the following methods:
    - `get`: Retrieve a single lawyer profile using its ID.
    """
    queryset = LawyerProfile.objects.all()
    serializer_class = LawyerDetailedSerializer
    lookup_field = "id"



class MyProfileView(RetrieveUpdateAPIView):
    """
    MyProfileView allows the logged-in user to view or edit their own profile.
    This class contains the following methods:
    - `get`: Retrieve the current user's profile (lawyer or client).
    - `patch`: Partially update the current user's profile.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = LawyerProfileSerializer

    
    def get_object(self):
        user = self.request.user
        return user.lawyer_profile if user.is_lawyer else user.client_profile

    def get_serializer_class(self):
        return LawyerProfileSerializer if self.request.user.is_lawyer else ClientProfileSerializer
