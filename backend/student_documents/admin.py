from django.contrib import admin

from .models import StudentDocument


@admin.register(StudentDocument)
class StudentDocumentAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "student",
        "document_type",
        "title",
        "academic_session",
        "status",
        "uploaded_by",
        "verified_by",
        "created_at",
    )

    list_filter = (
        "document_type",
        "status",
        "academic_session",
        "created_at",
    )

    search_fields = (
        "student__first_name",
        "student__last_name",
        "student__admission_number",
        "student__student_id",
        "title",
    )

    readonly_fields = (
        "uploaded_by",
        "verified_by",
        "verified_at",
        "created_at",
        "updated_at",
    )

    ordering = (
        "-created_at",
    )

    list_per_page = 25