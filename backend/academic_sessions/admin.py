from django.contrib import admin

from .models import AcademicSession


@admin.register(AcademicSession)
class AcademicSessionAdmin(admin.ModelAdmin):
    list_display = (
        "session",
        "start_date",
        "end_date",
        "status",
        "created_at",
    )

    list_filter = (
        "status",
    )

    search_fields = (
        "session",
        "description",
    )

    ordering = (
        "-start_date",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

