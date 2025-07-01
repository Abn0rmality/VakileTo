from django.urls import path
from . import views
from .views import ArticleListView, ArticleDetailView
urlpatterns = [
    path('home/', views.HomeView.as_view()),
    path('articles/', ArticleListView.as_view(), name='article-list'),
    path('articles/<int:pk>/', ArticleDetailView.as_view(), name='article-detail'),

]