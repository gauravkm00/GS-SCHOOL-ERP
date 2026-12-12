from django.urls import path

from .views import (
    StudentDocumentDetailView,
    StudentDocumentListCreateView,
    StudentDocumentRejectView,
    StudentDocumentStudentListView,
    StudentDocumentVerifyView,
)


urlpatterns = [
    # List + Upload
    path(
        "student-documents/",
        StudentDocumentListCreateView.as_view(),
        name="student-document-list-create",
    ),

    # Student-wise documents
    path(
        "student-documents/student/<int:student_id>/",
        StudentDocumentStudentListView.as_view(),
        name="student-document-student-list",
    ),

    # Verify
    path(
        "student-documents/<int:pk>/verify/",
        StudentDocumentVerifyView.as_view(),
        name="student-document-verify",
    ),

    # Reject
    path(
        "student-documents/<int:pk>/reject/",
        StudentDocumentRejectView.as_view(),
        name="student-document-reject",
    ),

    # Detail + Update + Delete
    path(
        "student-documents/<int:pk>/",
        StudentDocumentDetailView.as_view(),
        name="student-document-detail",
    ),
]