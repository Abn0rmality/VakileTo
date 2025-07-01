from django.urls import path
from . import views

urlpatterns = [
    path('home/', views.HomeView.as_view()),
    path('tickets/create/', views.TicketCreateView.as_view()),

]