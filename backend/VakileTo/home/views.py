from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from rest_framework import status
from .models import Article
from .serializers import ArticleSerializer


class HomeView(APIView):

    def get(self, request):
        return Response({"message":"hello"})


class ArticleListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        articles = Article.objects.all()
        serializer = ArticleSerializer(articles, many=True)
        return Response(serializer.data)

class ArticleDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        try:
            article = Article.objects.get(pk=pk)
        except Article.DoesNotExist:
            return Response({"error": "Article not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = ArticleSerializer(article)
        return Response(serializer.data)
