# serializers.py
from rest_framework import serializers
from .models import Article

class ArticleSerializer(serializers.ModelSerializer):
    author = serializers.StringRelatedField()  # نمایش نام کاربری نویسنده

    class Meta:
        model = Article
        fields = ['id', 'title', 'body', 'author', 'created_at', 'updated_at']
