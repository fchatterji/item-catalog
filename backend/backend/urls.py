"""Root URL configuration: the admin site plus the item catalog API."""

from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("item_catalog.urls")),
]
