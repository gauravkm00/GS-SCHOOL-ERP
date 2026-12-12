from django.urls import path

from .views import (
    BulkStudentPromotionView,
    PromotionEligibleStudentsView,
    StudentPromotionDetailView,
    StudentPromotionHistoryView,
    StudentPromotionListCreateView,
)


urlpatterns = [

    # =========================================================
    # Eligible Students
    # GET /api/school/student-promotions/students/
    # =========================================================

    path(
        "student-promotions/students/",
        PromotionEligibleStudentsView.as_view(),
        name="student-promotion-students",
    ),


    # =========================================================
    # Bulk Promotion
    # POST /api/school/student-promotions/promote/
    # =========================================================

    path(
        "student-promotions/promote/",
        BulkStudentPromotionView.as_view(),
        name="student-promotion-bulk",
    ),


    # =========================================================
    # Student Promotion History
    # GET /api/school/student-promotions/history/<student_id>/
    # =========================================================

    path(
        "student-promotions/history/<int:student_id>/",
        StudentPromotionHistoryView.as_view(),
        name="student-promotion-history",
    ),


    # =========================================================
    # List + Single Promotion
    # GET / POST /api/school/student-promotions/
    # =========================================================

    path(
        "student-promotions/",
        StudentPromotionListCreateView.as_view(),
        name="student-promotion-list-create",
    ),


    # =========================================================
    # Single Promotion Detail
    # GET /api/school/student-promotions/<id>/
    # =========================================================

    path(
        "student-promotions/<int:pk>/",
        StudentPromotionDetailView.as_view(),
        name="student-promotion-detail",
    ),
]