from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.UserRegisterView.as_view()),
    path('otp-confirm/', views.OtpConfirmView.as_view())

]