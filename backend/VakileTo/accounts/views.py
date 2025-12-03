from rest_framework.views import Response, APIView
from rest_framework.generics import RetrieveUpdateAPIView, RetrieveAPIView, ListAPIView
from rest_framework.permissions import IsAuthenticated
from utils.permissions import HasOTPData, IsNotAuthenticated
from utils.paginations import LawyerProfilePagination
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from .serializers import UserRegisterSerializer, ClientProfileSerializer, LawyerProfileSerializer, \
    LawyerPublicSerializer, LawyerDetailedSerializer
from utils.helpers import store_otp, delete_otp, get_otp_data
from accounts.models import User, LawyerProfile, FieldCategory
from django.db.models import Q
import random
from django.shortcuts import get_object_or_404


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
        - `national_code` (string, 10 digits): Must match the pattern `^\d{10}$`, otherwise a validation error is raised.
        - `is_lawyer` (boolean): Indicates whether the registering user is a lawyer (`true`) or a client (`false`).

        **Responses**:
        - `201`: `{"detail": "OTP sent successfully. <otp>"}` when data is valid and OTP is generated.
        - `400`: Validation errors from `UserRegisterSerializer`.
    """
    serializer_class = UserRegisterSerializer
    permission_classes = (IsNotAuthenticated,)

    def post(self, request):
        print(request.user.is_authenticated)
        serializer = self.serializer_class(data=request.data)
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

    - `POST`:
        Sends an OTP to the given phone number for login verification.

        **Body parameters (JSON)**:
        - `phone_num` (string, required): Phone number of an existing `User`. If no user
          exists with this phone, a `404` is returned.

        **Responses**:
        - `200`: `{"detail": "OTP sent successfully.<otp>"}` when the OTP is generated.
        - `400`: `{"detail": "Phone number is required."}` if `phone_num` is missing.
        - `404`: If a user with the supplied `phone_num` does not exist.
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
            - `{"detail": "OTP expired or not found."}` when there is no OTP for the phone.
            - `{"detail": "Incorrect OTP."}` when `code` does not match.
            - `{"detail": "Invalid OTP action."}` for unexpected OTP metadata.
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
        - `200`: Returns the updated profile data.
        - `400`: When provided data fails serializer validation.
        - `401`: When the request is unauthenticated (requires valid JWT access token).
    """
    permission_classes = [IsAuthenticated]
    serializer_class = LawyerProfileSerializer

    def get_object(self):
        user = self.request.user
        return user.lawyer_profile if user.is_lawyer else user.client_profile

    def get_serializer_class(self):
        return LawyerProfileSerializer if self.request.user.is_lawyer else ClientProfileSerializer
