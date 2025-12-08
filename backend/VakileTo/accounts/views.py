import logging
import random
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.generics import (
    ListAPIView,
    RetrieveAPIView,
    RetrieveUpdateAPIView,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import FieldCategory, LawyerProfile, User
from accounts.serializers import (
    ClientProfileSerializer,
    LawyerDetailedSerializer,
    LawyerProfileSerializer,
    LawyerPublicSerializer,
    UserRegisterSerializer,
)
from utils.helpers import delete_otp, get_otp_data, store_otp
from utils.paginations import LawyerProfilePagination
from utils.permissions import IsNotAuthenticated

logger = logging.getLogger(__name__)


class UserRegisterView(APIView):
    """
    UserRegisterView handles the initial step of user registration.

    - `POST`:
        Starts registration by validating user data with `UserRegisterSerializer`,
        temporarily storing it, and sending an OTP for phone verification.

        **Body parameters (JSON)** – all validated by `UserRegisterSerializer`:
        - `phone_num` (string): User phone number in the expected format (used as login identifier).
        - `first_name` (string): User first name.
        - `last_name` (string): User last name.
        - `national_code` (string, 10 digits): Must match the pattern `^\\d{10}$`, otherwise a validation error is raised.
        - `is_lawyer` (boolean): Indicates whether the registering user is a lawyer (`true`) or a client (`false`).

        **Responses**:
        - `201`: `{"detail": "Verification code has been sent to your phone number.", "code": "<6-digit-otp>"}` when data is valid and OTP is generated.
          **Note**: The OTP code is included in the response for development purposes (SMS system not yet implemented).
        - `400`: Validation errors from `UserRegisterSerializer` with field-specific error messages.
        - `429`: `{"detail": "Request was throttled. Expected available in X seconds."}` when rate limit is exceeded (5 requests per minute).
    """
    serializer_class = UserRegisterSerializer
    permission_classes = (IsNotAuthenticated,)
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'otp'

    def post(self, request):
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            phone = serializer.validated_data["phone_num"]
            otp = str(random.randint(100000, 999999))
            store_otp(phone, otp, "register", serializer.validated_data)
            
            logger.info(f"OTP generated for registration: phone={phone[:4]}****")
            
            return Response(
                {"detail": "Verification code has been sent to your phone number.", "code":otp},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """
    LoginView handles the start of the login process using a phone number.

    - `POST`:
        Sends an OTP to the given phone number for login verification.

        **Body parameters (JSON)**:
        - `phone_num` (string, required): Phone number of an existing `User`. If no user
          exists with this phone, a `404` is returned.

        **Responses**:
        - `200`: `{"detail": "Verification code has been sent to your phone number.", "code": "<6-digit-otp>"}` when the OTP is generated.
          **Note**: The OTP code is included in the response for development purposes (SMS system not yet implemented).
        - `400`: `{"detail": "Phone number is required."}` if `phone_num` is missing.
        - `404`: `{"detail": "User not found."}` if a user with the supplied `phone_num` does not exist.
        - `429`: `{"detail": "Request was throttled. Expected available in X seconds."}` when rate limit is exceeded (5 requests per minute).
    """
    permission_classes = (IsNotAuthenticated,)
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'otp'

    def post(self, request):
        phone = request.data.get("phone_num")
        if not phone:
            return Response(
                {"detail": "Phone number is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = get_object_or_404(User, phone_num=phone)
        otp = str(random.randint(100000, 999999))
        store_otp(phone, otp, "login")
        
        logger.info(f"OTP generated for login: phone={phone[:4]}****, user_id={user.id}")
        
        return Response(
            {"detail": "Verification code has been sent to your phone number.", "code":otp},
            status=status.HTTP_200_OK
        )


class OtpConfirmView(APIView):
    """
    OtpConfirmView finalizes either user registration or login using OTP.

    - `POST`:
        Validates the OTP previously sent for either registration or login and, on success,
        returns JWT tokens.

        **Body parameters (JSON)**:
        - `phone_num` (string, required): Phone number used during the original OTP request.
        - `code` (string / integer, required): The 6‑digit OTP code received by the user.

        **Behavior**:
        - If the stored OTP action is `"register"`:
            - Uses the previously stored `UserRegisterSerializer`-validated data:
                - `phone_num` (string)
                - `first_name` (string)
                - `last_name` (string)
                - `national_code` (string, 10 digits)
                - `is_lawyer` (boolean)
            - Creates either:
                - `User.objects.create_lawyer(**user_data)` when `is_lawyer` is `True`, or
                - `User.objects.create_user(**user_data)` otherwise.
        - If the stored OTP action is `"login"`:
            - Retrieves an existing `User` by `phone_num`.

        **Responses**:
        - `200`: On success, returns `{"access": "<access_token>", "refresh": "<refresh_token>"}`.
        - `400`:
            - `{"detail": "Verification code has expired or is invalid. Please request a new code."}` when there is no OTP for the phone.
            - `{"detail": "Invalid verification code. Please check and try again."}` when `code` does not match.
            - `{"detail": "Invalid verification session. Please start the process again."}` for unexpected OTP metadata.
        - `429`: `{"detail": "Request was throttled. Expected available in X seconds."}` when rate limit is exceeded (10 requests per minute).
    """
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'otp_confirm'

    def post(self, request):
        phone = request.data.get("phone_num")
        code = str(request.data.get("code", "")).strip()

        if not phone:
            return Response(
                {"detail": "Phone number is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not code or len(code) != 6:
            return Response(
                {"detail": "Verification code must be 6 digits."},
                status=status.HTTP_400_BAD_REQUEST
            )

        otp_data = get_otp_data(phone)

        if not otp_data:
            logger.warning(f"OTP validation failed: expired or not found for phone={phone[:4]}****")
            return Response(
                {"detail": "Verification code has expired or is invalid. Please request a new code."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if code != otp_data["otp"]:
            logger.warning(f"OTP validation failed: incorrect code for phone={phone[:4]}****")
            return Response(
                {"detail": "Invalid verification code. Please check and try again."},
                status=status.HTTP_400_BAD_REQUEST
            )

        action = otp_data["action"]

        try:
            if action == "register":
                user_data = otp_data["user_data"]
                if user_data["is_lawyer"]:
                    user = User.objects.create_lawyer(**user_data)
                    logger.info(f"New lawyer registered: user_id={user.id}, phone={phone[:4]}****")
                else:
                    user = User.objects.create_user(**user_data)
                    logger.info(f"New client registered: user_id={user.id}, phone={phone[:4]}****")

            elif action == "login":
                user = get_object_or_404(User, phone_num=phone)
                logger.info(f"User logged in: user_id={user.id}, phone={phone[:4]}****")

            else:
                logger.error(f"Invalid OTP action: {action} for phone={phone[:4]}****")
                return Response(
                    {"detail": "Invalid verification session. Please start the process again."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            refresh = RefreshToken.for_user(user)
            delete_otp(phone)

            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error during OTP confirmation: {str(e)}, phone={phone[:4]}****")
            return Response(
                {"detail": "An error occurred during verification. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class LawyerProfileListView(ListAPIView):
    """
    LawyerProfileListView lists all public lawyer profiles with search & filter options.

    - `GET`:
        Returns a paginated list of lawyer profiles, serialized with `LawyerPublicSerializer`.
        Supports multiple search and filter query parameters.

        **Query parameters (URL query string)**:
        - `county` (string, optional): Case-insensitive partial match on `LawyerProfile.county.name`.
        - `province` (string, optional): Case-insensitive partial match on
          `LawyerProfile.county.province.name`.
        - `field` (string, optional): Case-insensitive partial match on related
          `FieldCategory.name` (`LawyerProfile.fields` many‑to‑many).
        - `name` (string, optional): Case-insensitive partial match on the linked `User`’s
          `first_name` or `last_name`.
        - `experience` (string, optional): Range filter in the form `"min-max"` (e.g. `"0-1"`,
          `"2-5"`). Filters `years_of_experience` to be `>= min` and `< max`. Invalid formats
          are ignored and no experience filter is applied.
        - `sort` (string, optional): When set to `"rating"`, orders results by
          `average_rating` in descending order. Any other value leaves the default ordering.

        **Pagination**:
        - Uses `LawyerProfilePagination`. The exact page/query parameter names depend on that
          class (typically `page`, `page_size`, etc.).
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

    - `GET`:
        Retrieve a single lawyer profile using its ID and serialize it with
        `LawyerDetailedSerializer`.

        **Path parameter**:
        - `id` (integer): The primary key of the `LawyerProfile` instance to retrieve.

        **Responses**:
        - `200`: Returns a serialized `LawyerProfile` including read‑only fields such as
          `projects`, `ratings`, `average_rating`, etc.
        - `404`: If no profile exists with the given `id`.
    """
    queryset = LawyerProfile.objects.all()
    serializer_class = LawyerDetailedSerializer
    lookup_field = "id"


class MyProfileView(RetrieveUpdateAPIView):
    """
    MyProfileView allows the logged-in user to view or edit their own profile.

    - `GET`:
        Retrieve the current authenticated user’s profile (lawyer or client).
        - If `request.user.is_lawyer` is `True`, returns a `LawyerProfile` serialized using
          `LawyerProfileSerializer`.
        - Otherwise, returns a `ClientProfile` serialized using `ClientProfileSerializer`.

    - `PATCH`:
        Partially update the current user’s profile. The accepted fields differ depending on
        whether the user is a lawyer or a client.

        **Common nested `user` fields (through `BaseProfileSerializer.user` source)**:
        - `email` (string, optional): `user.email`.
        - `phone_num` (string, optional): `user.phone_num`.
        - `first_name` (string, optional): `user.first_name`.
        - `last_name` (string, optional): `user.last_name`.
        - `gender` (string/choice, optional): `user.gender` – one of `GenderChoices`.
        - `birth_date` (date, optional – ISO 8601 `YYYY-MM-DD`): `user.birth_date`.
        - `is_lawyer` (boolean, optional): `user.is_lawyer` (usually not changed after creation).
        - `national_code` is **read-only** and cannot be changed.

        **For lawyers (`LawyerProfileSerializer`) additional fields**:
        - `years_of_experience` (integer, optional).
        - `county` (integer, optional): Primary key of an `iranian_cities.County`.
        - `picture` (file / URL depending on configuration, optional).
        - `verified` (boolean, read-only): Cannot be set by the user.
        - `license_number` (string, optional).
        - `availability_note` (string, optional).
        - `bio` (string, optional).
        - `fields` (array of integers, optional): List of `FieldCategory` primary keys to set as
          the lawyer’s practice fields. This list fully replaces the existing relations.
        - `average_rating`, `projects`, `ratings`, `created_at` are **read-only**.

        **For clients (`ClientProfileSerializer`) additional fields**:
        - `county` (integer, optional): Primary key of an `iranian_cities.County`.
        - `bio` (string, optional).
        - `created_at` is **read-only**.

        **Responses**:
        - `200`: Returns the updated profile data on successful update, or current profile data on GET.
        - `400`: `{"detail": "Validation error", "errors": {...}}` when provided data fails serializer validation.
        - `401`: `{"detail": "Authentication credentials were not provided."}` when the request is unauthenticated.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = LawyerProfileSerializer

    def get_object(self):
        user = self.request.user
        return user.lawyer_profile if user.is_lawyer else user.client_profile

    def get_serializer_class(self):
        return LawyerProfileSerializer if self.request.user.is_lawyer else ClientProfileSerializer
