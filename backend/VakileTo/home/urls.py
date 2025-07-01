from django.urls import path
from . import views

urlpatterns = [
    path('tickets/create/', views.TicketCreateView.as_view()),
    path('tickets/<int:ticket_id>/messages/', views.TicketMessageView.as_view()),

]