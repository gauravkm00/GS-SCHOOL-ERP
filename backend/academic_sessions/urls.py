from django.urls import path

from .views import (
    AcademicSessionListCreateView,
    AcademicSessionDetailView,
    SetActiveSessionView,
)


urlpatterns = [
    path(
        "",
        AcademicSessionListCreateView.as_view(),
        name="academic-session-list-create",
    ),

    path(
        "<int:pk>/",
        AcademicSessionDetailView.as_view(),
        name="academic-session-detail",
    ),

    path(
        "<int:pk>/set-active/",
        SetActiveSessionView.as_view(),
        name="academic-session-set-active",
    ),
]

