from rest_framework.views import Response, APIView
from rest_framework.generics import RetrieveUpdateAPIView, RetrieveAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated
from utils.permissions import HasOTPData, IsNotAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from .serializers import UserRegisterSerializer, ClientProfileSerializer, LawyerProfileSerializer, LawyerPublicSerializer
from utils.helpers import setup_otp_code
from accounts.models import User, LawyerProfile, FieldCategory
from django.db.models import Q
from django.views.decorators.csrf import ensure_csrf_cookie
from django.utils.decorators import method_decorator



@method_decorator(ensure_csrf_cookie, name='dispatch')
class UserRegisterView(APIView):
    """
    UserRegisterView handles the initial step of user registration.
    This class contains the following methods:
    - `post`: Validates user data, stores it in session, and sends an OTP for phone verification.
    """
    serializer_class = UserRegisterSerializer
    permission_classes = (IsNotAuthenticated,)


    def post(self, request):
        serializer = self.serializer_class(data=request.POST)
        if serializer.is_valid():
            request.session.flush()
            request.session["user"] = serializer.validated_data
            request.session["auth_action"] = "register"
            otp = setup_otp_code(request)
            print(otp)
            # sms service goes here.
            return Response({"temp_msg": f"{otp}"}, status=status.HTTP_201_CREATED)
        print(serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



@method_decorator(ensure_csrf_cookie, name='dispatch')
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
            return Response({"detail": "Phone number is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(phone_num=phone)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=404)

        otp = setup_otp_code(request)
        print(otp)
        request.session.flush()
        request.session["otp"] = otp
        request.session["phone_num"] = phone
        request.session["auth_action"] = "login"
        # Send SMS here...
        print(f"[DEBUG] OTP for {phone} is {otp}")
        print(request.session["phone_num"])
        return Response({"detail": f"OTP sent successfully: {otp}"}, status=status.HTTP_200_OK)



class OtpConfirmView(APIView):
    """
    OtpConfirmView finalizes either user registration or login using OTP.
    This class contains the following methods:
    - `post`: Validates OTP and either creates a new user or returns access tokens.
    """


    def post(self, request):
        print("SESSION:", request.session.items())
        print("HEADERS:", request.headers)

        action = request.session.get("auth_action")
        otp, code = str(request.session.get("otp")), str(request.POST.get("code"))

        # registration otp check
        if action == "register":
            user_data = request.session.get("user")
            if not code:
                return Response({"message": "Code parameter cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)
            if code == otp:
                if user_data["is_lawyer"] is True:
                    user = User.objects.create_lawyer(**user_data)
                else:
                    user = User.objects.create_user(**user_data)
                refresh = RefreshToken.for_user(user)
                request.session.flush()
                return Response({"access": str(refresh.access_token), "refresh": str(refresh),}, status=status.HTTP_201_CREATED)
            return Response({"message": "Code does not match otp."}, status=status.HTTP_400_BAD_REQUEST)

        # login otp check
        if action == "login":
            phone = request.session.get("phone_num")
            if not (code and otp and phone):
                return Response({"detail": "Session expired or invalid."}, status=status.HTTP_400_BAD_REQUEST)
            if str(code) != str(otp):
                return Response({"detail": "Incorrect OTP."}, status=status.HTTP_400_BAD_REQUEST)
            try:
                user = User.objects.get(phone_num=phone)
            except User.DoesNotExist:
                return Response({"detail": "User does not exist."}, status=status.HTTP_404_NOT_FOUND)
            refresh = RefreshToken.for_user(user)
            request.session.flush()

            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }, status=200)

        return Response({"message": "No sessions found, please retry registration process."},
                        status=status.HTTP_400_BAD_REQUEST)



class LawyerProfileListView(ListAPIView):
    """
    LawyerProfileListView lists all public lawyer profiles with search & filter options.
    This class contains the following methods:
    - `get`: Supports filtering by county, field, name, and experience range via query params.
    """
    serializer_class = LawyerPublicSerializer

    def get_queryset(self):
        queryset = LawyerProfile.objects.select_related("user", "county").prefetch_related("fields").all()
        request = self.request
        city = request.GET.get("county")
        field = request.GET.get("field")
        name = request.GET.get("name")
        experience = request.GET.get("experience")  # expects values like: "0-1", "1-4"

        if city:
            queryset = queryset.filter(county__name__icontains=city)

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
                pass  # silently ignores

        return queryset.distinct()



class LawyerProfileDetailView(RetrieveAPIView):
    """
    LawyerProfileDetailView returns the public details of a specific lawyer.
    This class contains the following methods:
    - `get`: Retrieve a single lawyer profile using its ID.
    """
    queryset = LawyerProfile.objects.all()
    serializer_class = LawyerPublicSerializer
    lookup_field = "id"



class MyProfileView(RetrieveUpdateAPIView):
    """
    MyProfileView allows the logged-in user to view or edit their own profile.
    This class contains the following methods:
    - `get`: Retrieve the current user's profile (lawyer or client).
    - `patch`: Partially update the current user's profile.
    """
    permission_classes = [IsAuthenticated]

    
    def get_object(self):
        user = self.request.user
        return user.lawyer_profile if user.is_lawyer else user.client_profile

    def get_serializer_class(self):
        return LawyerProfileSerializer if self.request.user.is_lawyer else ClientProfileSerializer