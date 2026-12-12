from django.urls import path

from .views import (
    HouseListCreateView,
    HouseDetailView,
    HouseStatusView,
)


urlpatterns = [
    path(
        "",
        HouseListCreateView.as_view(),
        name="house-list-create",
    ),

    path(
        "<int:pk>/",
        HouseDetailView.as_view(),
        name="house-detail",
    ),

    path(
        "<int:pk>/status/",
        HouseStatusView.as_view(),
        name="house-status",
    ),
]

