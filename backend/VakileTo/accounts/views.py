from rest_framework.views import Response, APIView
from permissions import IsNotAuthenticated, SessionPermission
from rest_framework import status
from .serializers import UserRegisterSerializer
from utils import setup_otp_code
from accounts.models import User



class UserRegisterView(APIView):
    serializer_class = UserRegisterSerializer
    permission_classes = (IsNotAuthenticated,)

    def post(self, request):
        serializer = self.serializer_class(data=request.POST)
        if serializer.is_valid():
            request.session["user"] = serializer.validated_data
            otp = setup_otp_code(request)
            # sms service goes here.
            return Response({"temp_msg": f"{otp}"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)





class OtpConfirmView(APIView):
    permission_classes = (IsNotAuthenticated, SessionPermission)

    def post(self, request):
        user_data = request.session.get("user")
        otp, code = str(request.session.get("otp")), str(request.POST.get("code"))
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
