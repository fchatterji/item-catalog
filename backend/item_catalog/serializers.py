from rest_framework import serializers

from item_catalog.models import Category, Item


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name")


class ItemSerializer(serializers.ModelSerializer):
    # Read-only convenience field so the frontend can show the category name.
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Item
        fields = ("id", "name", "description", "category", "category_name")
