from django.urls import path
from rest_framework.urlpatterns import format_suffix_patterns

from item_catalog import views

urlpatterns = [
    path("categories/", views.CategoryList.as_view()),
    path("category/<int:pk>/", views.CategoryDetail.as_view()),
    path("items/", views.ItemList.as_view()),
    path("item/<int:pk>/", views.ItemDetail.as_view()),
    path("config/", views.FrontendConfig.as_view()),
]

# Also serve every endpoint with a format suffix, e.g. /categories.json
urlpatterns = format_suffix_patterns(urlpatterns)
