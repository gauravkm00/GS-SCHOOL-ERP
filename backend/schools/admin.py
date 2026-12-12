from django.contrib import admin

from .models import SchoolProfile


@admin.register(SchoolProfile)
class SchoolProfileAdmin(admin.ModelAdmin):
    list_display = (
        "school_name",
        "school_code",
        "city",
        "state",
        "phone",
        "email",
        "updated_at",
    )

    search_fields = (
        "school_name",
        "school_code",
        "registration_number",
        "city",
        "state",
        "principal_name",
    )

    list_filter = (
        "state",
        "city",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

