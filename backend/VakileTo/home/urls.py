from django.urls import path
from . import views
from .views import ArticleListView, ArticleDetailView


urlpatterns = [
    path('articles/', ArticleListView.as_view(), name='article-list'),
    path('articles/<int:pk>/', ArticleDetailView.as_view(), name='article-detail'),

    path('tickets/create/', views.TicketCreateView.as_view()),
    path('tickets/<int:ticket_id>/messages/', views.TicketMessageView.as_view()),
    path("tickets/<int:ticket_id>/advance-phase/", views.AdvanceTicketPhaseView.as_view()),
    path("tickets/<int:ticket_id>/update-status/", views.UpdateTicketStatusView.as_view()),
    path('tickets/my-tickets/', views.MyTicketsView.as_view()),

    path("projects/", views.ProjectListView.as_view()),
    path("projects/<int:project_id>/rate/", views.CreateRatingView.as_view()),


    path('lists/cities/', views.StateCityGroupedView.as_view()),
    path('lists/fields/', views.FieldGroupedView.as_view()),


]