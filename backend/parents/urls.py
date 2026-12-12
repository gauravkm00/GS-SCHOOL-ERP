from django.urls import path

from .views import (
    ParentDetailView,
    ParentListCreateView,
    ParentStudentDetailView,
    ParentStudentListCreateView,
)


urlpatterns = [

    path(
        "parents/",
        ParentListCreateView.as_view(),
        name="parent-list-create",
    ),

    path(
        "parents/<int:pk>/",
        ParentDetailView.as_view(),
        name="parent-detail",
    ),

    path(
        "parent-students/",
        ParentStudentListCreateView.as_view(),
        name="parent-student-list-create",
    ),

    path(
        "parent-students/<int:pk>/",
        ParentStudentDetailView.as_view(),
        name="parent-student-detail",
    ),
]