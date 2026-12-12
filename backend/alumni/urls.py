from django.urls import path

from .views import (
    AlumniDetailView,
    AlumniListCreateView,
)


urlpatterns = [
    path(
        "alumni/",
        AlumniListCreateView.as_view(),
        name="alumni-list-create",
    ),

    path(
        "alumni/<int:pk>/",
        AlumniDetailView.as_view(),
        name="alumni-detail",
    ),
]