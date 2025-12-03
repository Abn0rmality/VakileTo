from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    # authentication
    path('register/', views.UserRegisterView.as_view()),
    path('otp-confirm/', views.OtpConfirmView.as_view()),
    path('login/', views.LoginView.as_view()),
    path('refresh/', TokenRefreshView.as_view()),

    # profile management
    path('my-profile/', views.MyProfileView.as_view()),
    path('lawyer-profiles/', views.LawyerProfileListView.as_view()),
    path('lawyer-profiles/<int:id>/', views.LawyerProfileDetailView.as_view()),



]