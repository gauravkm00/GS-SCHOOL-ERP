from django.urls import path

from .views import (
    StudentListCreateView,
    StudentDetailView,
    StudentStatusView,
)


urlpatterns = [

    path(
        "",
        StudentListCreateView.as_view(),
        name="student-list-create",
    ),

    path(
        "<int:pk>/",
        StudentDetailView.as_view(),
        name="student-detail",
    ),

    path(
        "<int:pk>/status/",
        StudentStatusView.as_view(),
        name="student-status",
    ),

]