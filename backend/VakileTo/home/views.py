from rest_framework.views import APIView
from rest_framework.response import Response
from .signals import notify_client_if_first_lawyer_reply
from .serializers import ArticleSerializer, TicketSerializer, TicketListSerializer, ProvinceWithCountiesSerializer
from .serializers import RatingCreateSerializer, ProjectListSerializer
from accounts.serializers import FieldCategory, FieldCategorySerializer
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView
from .models import Ticket, TicketAttachment, Article, Project, Rating
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from utils.permissions import CanCreateTicketPermission, IsTicketParticipant, AcceptedByLawyerPermission
from utils.helpers import TicketStatusChoices
from django.shortcuts import get_object_or_404
from utils.redis_messaging import redis_messenger
from django.core.cache import cache
from iranian_cities.models import Province



class TicketCreateView(CreateAPIView):
    """
    Creates a new ticket between a client and a lawyer.

    - `POST`:
        Creates a `Ticket` using `TicketSerializer`. The `client` and `lawyer` are injected
        from the authenticated user context/permissions, not from the request body.

        **Body parameters (JSON)**:
        - No direct fields are required in the body for creation. Any provided `client`,
          `lawyer`, or `expires_at` values in the request body are ignored/overwritten:
            - `client`: Set internally to `request.client_profile.id`.
            - `lawyer`: Set internally to `request.lawyer_profile.id`.
            - `expires_at`: Explicitly removed before validation.

        **Ticket fields (from `TicketSerializer`)**:
        - `id` (integer, read-only)
        - `client` (relation, read-only here; set from authenticated client profile)
        - `lawyer` (relation, read-only here; set from matched lawyer profile)
        - `status` (string, read-only)
        - `phase` (string, read-only)
        - `accepted_by_lawyer` (boolean, read-only)
        - `created_at` (datetime, read-only)
        - `expires_at` (datetime, read-only)

        **Responses**:
        - `201`: Returns the created `Ticket` serialized by `TicketSerializer`.
        - `400`: Serializer validation errors.
        - `401`: When the user is not authenticated or lacks `CanCreateTicketPermission`.
    """
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated, CanCreateTicketPermission]

    def create(self, request, *args, **kwargs):
        mutable_data = request.data.copy()
        mutable_data["client"] = request.client_profile.id # from permission middleware
        mutable_data["lawyer"] = request.lawyer_profile.id # from permission middleware
        mutable_data.pop("expires_at", None)
        serializer = self.get_serializer(data=mutable_data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data, status=201)



class ArticleListView(ListAPIView):
    """
    Returns a list of all articles.

    - `GET`:
        Lists all `Article` instances serialized by `ArticleSerializer`.

        **Query parameters**:
        - No additional query parameters are required or used by this endpoint.

        **Response**:
        - `200`: An array of article objects with fields:
            - `id` (integer)
            - `title` (string)
            - `body` (string)
            - `author` (string, from `Article.__str__`)
            - `created_at` (datetime)
            - `updated_at` (datetime)
    """
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer



class ArticleDetailView(RetrieveAPIView):
    """
    Retrieve the detail of a single article by its ID.

    - `GET`:
        Returns a single `Article` serialized with `ArticleSerializer`.

        **Path parameter**:
        - `pk` (integer): Primary key of the `Article` to retrieve.

        **Response**:
        - `200`: Article detail object (`id`, `title`, `body`, `author`, `created_at`, `updated_at`).
        - `404`: When no article is found with the given `pk`.
    """
    queryset = Article.objects.all()
    serializer_class = ArticleSerializer
    lookup_field = "pk"




class MyTicketsView(ListAPIView):
    """
    Returns the authenticated user's tickets (either as a client or a lawyer).

    - `GET`:
        Returns a list of tickets for the current authenticated user, serialized with
        `TicketListSerializer`.

        **Behavior**:
        - If the user has a `client_profile`, returns tickets where `Ticket.client == client_profile`.
        - Else if the user has a `lawyer_profile`, returns tickets where `Ticket.lawyer == lawyer_profile`.
        - Otherwise, returns an empty list.

        **Ticket data in response** (read-only, via `TicketListSerializer`):
        - `id` (integer)
        - `client` (string representation of the client)
        - `lawyer` (string representation of the lawyer)
        - `status` (string)
        - `phase` (string)
        - `accepted_by_lawyer` (boolean)
        - `created_at` (datetime)
        - `expires_at` (datetime)
    """
    serializer_class = TicketListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        client_profile = getattr(user, "client_profile", None)
        lawyer_profile = getattr(user, "lawyer_profile", None)

        if client_profile:
            return Ticket.objects.filter(client=client_profile)

        if lawyer_profile:
            return Ticket.objects.filter(lawyer=lawyer_profile)

        return Ticket.objects.none()



class TicketMessageView(APIView):
    """
    Handles sending and retrieving messages within a ticket thread.

    - `GET`:
        Returns all messages and attachments for a ticket.
        **Path parameter**:
        - `ticket_id` (integer): ID of the `Ticket` whose conversation should be retrieved.

        **Response**:
        - `200`: A list/structure of messages and attachments as produced by `redis_messenger.get_results`.

    - `POST`:
        Sends a text message and/or uploads a file, depending on the ticket phase and permissions.

        **Path parameter**:
        - `ticket_id` (integer, required): ID of the `Ticket` to send a message to.

        **Body / form-data parameters**:
        - `text` (string, optional): Message text content.
        - `file` (file, optional, from `request.FILES`): File attachment.

        **Phase-specific behavior**:
        - `FREE_CHAT`:
            - Only one message per user is allowed (enforced via `redis_messenger.has_user_sent_message`).
            - File uploads (`file`) are **not allowed**.
        - `LEGAL_ADVICE`:
            - File uploads (`file`) are **not allowed**.
        - `DOCUMENT_REVIEW`:
            - If `file` is provided and the sender is **not** a lawyer:
                - The client can upload files, subject to `redis_messenger.check_attachment_limit`.
                - On success, a `TicketAttachment` is created.
            - If `file` is provided and the sender **is** a lawyer:
                - Request is rejected: `"Only the client can upload files in this phase."`.

        **Additional behavior**:
        - If a lawyer sends the first text message, `notify_client_if_first_lawyer_reply` is triggered.

        **Responses**:
        - `201`: `{"detail": "Message sent successfully."}` on success.
        - `400`:
            - `{"detail": "Message text or file is required."}` when both `text` and `file` are missing.
            - Any error message raised from `redis_messenger.check_attachment_limit`.
        - `403`:
            - When the user violates phase-specific rules (e.g., second message in `FREE_CHAT`,
              or unauthorized file upload).
        - `410`: `{"detail": "This ticket has expired."}` when `ticket.is_active()` is `False`.

    - `DELETE`:
        Deletes the ticket and all related cached data. Only the assigned lawyer can perform this.

        **Path parameter**:
        - `ticket_id` (integer, required): ID of the ticket to delete.

        **Responses**:
        - `204`: `{"detail": "Ticket and related data have been deleted."}` on success.
        - `403`: When the requesting user is not the ticket’s lawyer.
    """
    permission_classes = [IsAuthenticated, IsTicketParticipant, AcceptedByLawyerPermission]
    serializer_class = TicketSerializer

    def get_object(self, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)
        # Auto-accept by lawyer when opened
        if self.request.user.is_lawyer and ticket.lawyer == self.request.user.lawyer_profile:
            if not ticket.accepted_by_lawyer:
                ticket.accepted_by_lawyer = True
                ticket.status = "open"
                ticket.save(update_fields=["accepted_by_lawyer", "status"]) # avoid mass transaction
        self.check_object_permissions(self.request, ticket)
        return ticket

    def get(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        results = redis_messenger.get_results(ticket)
        return Response(results)

    def post(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        if not ticket.is_active():
            return Response({"detail": "This ticket has expired."}, status=status.HTTP_410_GONE)

        text = request.data.get("text")
        file = request.FILES.get("file")

        if not text and not file:
            return Response({"detail": "Message text or file is required."}, status=status.HTTP_400_BAD_REQUEST)

        user = request.user
        phase = ticket.phase

        # Phase: FREE_CHAT
        if phase == "FREE_CHAT":
            if redis_messenger.has_user_sent_message(ticket.id, user.id):
                return Response({"detail": "You have already sent a message in this ticket."}, status=status.HTTP_403_FORBIDDEN)
            if file:
                return Response({"detail": "File uploads are not allowed in this phase."}, status=status.HTTP_403_FORBIDDEN)

        # Phase: LEGAL_ADVICE
        elif phase == "LEGAL_ADVICE":
            if file:
                return Response({"detail": "File uploads are not allowed in this phase."}, status=status.HTTP_403_FORBIDDEN)

        # Phase: DOCUMENT_REVIEW
        elif phase == "DOCUMENT_REVIEW":
            if file:
                if not user.is_lawyer:
                    try:
                        redis_messenger.check_attachment_limit(ticket_id)
                        TicketAttachment.objects.create(ticket=ticket, sender=user, file=file)
                    except ValueError as e:
                        return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
                else:
                    return Response({"detail": "Only the client can upload files in this phase."}, status=status.HTTP_403_FORBIDDEN)

        # Handle Text Message
        if text:
            if user.is_lawyer and not redis_messenger.has_lawyer_notified(ticket_id):
                if redis_messenger.is_first_lawyer_reply(ticket_id, user):
                    notify_client_if_first_lawyer_reply(ticket, user)
            redis_messenger.add_message(ticket_id, request, text)

        return Response({"detail": "Message sent successfully."}, status=status.HTTP_201_CREATED)

    def delete(self, request, ticket_id):
        ticket = self.get_object(ticket_id)
        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the lawyer can delete this ticket."}, status=status.HTTP_403_FORBIDDEN)

        redis_messenger.delete_ticket_data(ticket_id)
        ticket.delete()
        return Response({"detail": "Ticket and related data have been deleted."}, status=status.HTTP_204_NO_CONTENT)



class AdvanceTicketPhaseView(APIView):
    """
    Allows the assigned client to advance the ticket to the next phase by paying:
    `FREE_CHAT` → `LEGAL_ADVICE` → `DOCUMENT_REVIEW`. Requires mocked payment flags.

    - `POST`:
        Advances the ticket phase and marks the corresponding payment flag as `True`.

        **Path parameter**:
        - `ticket_id` (integer, required): ID of the `Ticket` to advance.

        **Body parameters**:
        - No body fields are required; advancing is fully controlled by server-side logic
          and ticket state.

        **Behavior**:
        - Only the assigned client (`ticket.client`) can advance the phase.
        - If `ticket.phase == "FREE_CHAT"`:
            - If `ticket.paid_for_advice` is already `True`, returns an error.
            - Otherwise sets `paid_for_advice = True` and `phase = "LEGAL_ADVICE"`.
        - If `ticket.phase == "LEGAL_ADVICE"`:
            - If `ticket.paid_for_document` is already `True`, returns an error.
            - Otherwise sets `paid_for_document = True` and `phase = "DOCUMENT_REVIEW"`.
        - For any other phase (already at final phase), returns an error.

        **Responses**:
        - `200`: `{"detail": "Phase advanced to <PHASE>. Payment registered."}` on success.
        - `400`: When the ticket is already at the final phase, or a duplicate payment attempt
          is made.
        - `403`: When the current user is not the assigned client.
    """
    permission_classes = [IsAuthenticated, AcceptedByLawyerPermission]

    def post(self, request, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)

        if getattr(request.user, "client_profile", None) != ticket.client:
            return Response({"detail": "Only the assigned client can advance the ticket phase by paying."}, status=403)

        if ticket.phase == "FREE_CHAT":
            if ticket.paid_for_advice:
                return Response({"detail": "Already paid for legal advice."}, status=400)
            ticket.paid_for_advice = True
            ticket.phase = "LEGAL_ADVICE"

        elif ticket.phase == "LEGAL_ADVICE":
            if ticket.paid_for_document:
                return Response({"detail": "Already paid for document review."}, status=400)
            ticket.paid_for_document = True
            ticket.phase = "DOCUMENT_REVIEW"

        else:
            return Response({"detail": "Ticket is already at the final phase."}, status=400)

        ticket.save()
        return Response({"detail": f"Phase advanced to {ticket.phase}. Payment registered."})



class UpdateTicketStatusView(APIView):
    """
    Allows the assigned lawyer to update the ticket status (`open`, `closed`, `expired`, `agreement`).

    - `POST`:
        Updates the `Ticket.status` or closes & archives the ticket into a `Project`.

        **Path parameter**:
        - `ticket_id` (integer, required): ID of the `Ticket` whose status should be updated.

        **Body parameters (JSON)**:
        - `status` (string, required): New status value. Must be one of the valid choices
          defined in `TicketStatusChoices` (e.g., `"open"`, `"closed"`, `"expired"`, `"agreement"`).

        **Behavior**:
        - Only the assigned lawyer (`ticket.lawyer`) can change the status.
        - If `status == "closed"`:
            - When `ticket.phase != "FREE_CHAT"`:
                - Creates a `Project` with:
                    - `client` (Ticket.client)
                    - `lawyer` (Ticket.lawyer)
                    - `closed_phase` (ticket.phase, exposed as human-readable via
                      `ProjectListSerializer` later)
                    - `ticket_id` (ticket.id)
            - Deletes the ticket.
        - For any other valid status:
            - Simply updates `ticket.status` and saves.

        **Responses**:
        - `200`: `{"detail": "Ticket status updated to <status>."}` for non-closed statuses.
        - `200`: `{"detail": "Ticket closed and archived into a project."}` when closed and
          archived.
        - `400`: `{"detail": "Invalid status."}` when `status` is not allowed.
        - `403`: When the current user is not the assigned lawyer.
    """
    permission_classes = [IsAuthenticated, AcceptedByLawyerPermission]

    def post(self, request, ticket_id):
        ticket = get_object_or_404(Ticket, id=ticket_id)

        if getattr(request.user, "lawyer_profile", None) != ticket.lawyer:
            return Response({"detail": "Only the assigned lawyer can change the ticket status."}, status=403)

        new_status = request.data.get("status")
        valid_statuses = dict(TicketStatusChoices).keys()

        if new_status not in valid_statuses:
            return Response({"detail": "Invalid status."}, status=400)

        if new_status == "closed":
            if ticket.phase != "FREE_CHAT":
                Project.objects.create(
                    client=ticket.client,
                    lawyer=ticket.lawyer,
                    closed_phase=ticket.phase,
                    ticket_id=ticket.id,
                )
            ticket.delete()
            return Response({"detail": "Ticket closed and archived into a project."})

        ticket.status = new_status
        ticket.save()
        return Response({"detail": f"Ticket status updated to {ticket.status}."})



class StateCityGroupedView(APIView):
    """
    Returns a list of provinces, each with its counties; cached permanently after first request.

    - `GET`:
        Fetches, serializes, and caches provinces with their counties using
        `ProvinceWithCountiesSerializer`.

        **Query parameters**:
        - None. This endpoint always returns all provinces with their counties.

        **Response shape** (list of objects):
        - `id` (integer): Province ID.
        - `name` (string): Province name.
        - `counties` (array):
            - Each county object has:
                - `id` (integer)
                - `name` (string)
                - `province` (integer or nested depending on `CountySerializer` config; here it is
                  the primary key reference).
    """
    CACHE_KEY = "state_city_grouped"
    serializer_class = ProvinceWithCountiesSerializer

    def get(self, request):
        data = cache.get(self.CACHE_KEY)
        if not data:
            queryset = Province.objects.prefetch_related("counties").all()
            serializer = ProvinceWithCountiesSerializer(instance=queryset, many=True)
            data = serializer.data
            cache.set(self.CACHE_KEY, data, timeout=None)
        return Response(data)



class FieldGroupedView(APIView):
    """
    Returns a list of all available legal fields.

    - `GET`:
        Fetches and (optionally) caches all `FieldCategory` entries using `FieldCategorySerializer`.

        **Query parameters**:
        - None. This endpoint always returns all field categories.

        **Response shape** (list of objects from `FieldCategorySerializer`):
        - `id` (integer)
        - `name` (string)
        - `description` (string or `null`)
    """
    CACHE_KEY = "field_grouped"

    def get(self, request):
        data = cache.get(self.CACHE_KEY)
        if not data:
            fields = FieldCategory.objects.all()
            serializer = FieldCategorySerializer(instance=fields, many=True)
            data = serializer.data
            cache.set(self.CACHE_KEY, data, timeout=None)
        return Response(data)



class CreateRatingView(APIView):
    """
    Creates a rating for a finished project by the associated client.

    - `POST`:
        Allows the client who owns a `Project` to submit a single rating using
        `RatingCreateSerializer`.

        **Path parameter**:
        - `project_id` (integer, required): ID of the `Project` to rate.

        **Body parameters (JSON)**:
        - `score` (integer, required): Must be between 1 and 5 (validated in `validate_score`).
        - `review` (string, optional): Text review content associated with the rating.

        **Behavior**:
        - Only the client associated with the project (`project.client.user`) can rate it.
        - Ensures only one `Rating` per project.

        **Responses**:
        - `201`: Returns the created rating data (`score`, `review`) on success.
        - `400`:
            - When a rating already exists for the project.
            - When validation fails (e.g., `score` out of range).
        - `403`: When the authenticated user is not the client of the project.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, project_id):
        project = get_object_or_404(Project, id=project_id)

        # Ensure only the correct client can rate
        if project.client.user != request.user:
            return Response({"detail": "You are not authorized to rate this project."}, status=403)

        # Ensure only one rating per project
        if Rating.objects.filter(project=project).exists():
            return Response({"detail": "This project has already been rated."}, status=400)

        serializer = RatingCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(project=project)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)



class ProjectListView(APIView):
    """
    Returns a list of projects for the authenticated user, either as a client or a lawyer.

    - `GET`:
        Lists `Project` instances associated with the current user and serializes them with
        `ProjectListSerializer`.

        **Behavior**:
        - If the user has a `client_profile`, returns projects where `Project.client == client_profile`.
        - Else if the user has a `lawyer_profile`, returns projects where `Project.lawyer == lawyer_profile`.
        - Otherwise, returns an error indicating no associated role.

        **Response data** (`ProjectListSerializer`):
        - `id` (integer)
        - `lawyer` (string representation)
        - `client` (string representation)
        - `closed_phase` (string): Human-readable label for the phase at which the ticket was closed.
        - `created_at` (datetime)

        **Responses**:
        - `200`: List of projects for the current user.
        - `400`: `{"detail": "User profile not associated with a role."}` when the user has
          neither client nor lawyer profile.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        if hasattr(user, "client_profile"):
            projects = Project.objects.filter(client=user.client_profile)
        elif hasattr(user, "lawyer_profile"):
            projects = Project.objects.filter(lawyer=user.lawyer_profile)
        else:
            return Response({"detail": "User profile not associated with a role."}, status=400)

        serializer = ProjectListSerializer(projects, many=True)
        return Response(serializer.data)