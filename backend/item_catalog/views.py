from django.conf import settings
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from item_catalog.models import Category, Item
from item_catalog.serializers import CategorySerializer, ItemSerializer


class CategoryList(generics.ListCreateAPIView):
    """List all categories, or create a new category."""

    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class CategoryDetail(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a category (deleting removes its items)."""

    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class ItemList(generics.ListCreateAPIView):
    """List all items, or create a new item."""

    queryset = Item.objects.select_related("category")
    serializer_class = ItemSerializer


class ItemDetail(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete an item."""

    queryset = Item.objects.select_related("category")
    serializer_class = ItemSerializer


class FrontendConfig(APIView):
    """Runtime settings the Angular app needs (Google Sign-In is optional)."""

    def get(self, request, format=None):
        return Response({"googleClientId": settings.GOOGLE_CLIENT_ID})
