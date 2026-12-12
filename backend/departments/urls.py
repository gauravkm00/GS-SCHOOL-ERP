from django.urls import path

from .views import (
    DepartmentListCreateView,
    DepartmentDetailView,
    DepartmentStatusView,
)


urlpatterns = [
    path(
        "",
        DepartmentListCreateView.as_view(),
        name="department-list-create",
    ),

    path(
        "<int:pk>/",
        DepartmentDetailView.as_view(),
        name="department-detail",
    ),

    path(
        "<int:pk>/status/",
        DepartmentStatusView.as_view(),
        name="department-status",
    ),
]

