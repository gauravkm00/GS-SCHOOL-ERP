from django.urls import path

from .views import (
    AdmissionApproveView,
    AdmissionDetailView,
    AdmissionListCreateView,
    AdmissionStatusView,
)


urlpatterns = [
    path(
        "admissions/",
        AdmissionListCreateView.as_view(),
        name="admission-list-create",
    ),

    path(
        "admissions/<int:pk>/",
        AdmissionDetailView.as_view(),
        name="admission-detail",
    ),

    path(
        "admissions/<int:pk>/status/",
        AdmissionStatusView.as_view(),
        name="admission-status",
    ),

    path(
        "admissions/<int:pk>/approve/",
        AdmissionApproveView.as_view(),
        name="admission-approve",
    ),
]