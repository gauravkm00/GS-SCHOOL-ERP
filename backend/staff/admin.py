from django.contrib import admin

from .models import Staff


@admin.register(Staff)
class StaffAdmin(admin.ModelAdmin):

    list_display = (
        "employee_id",
        "first_name",
        "last_name",
        "staff_type",
        "designation",
        "department",
        "phone",
        "status",
    )

    list_filter = (
        "staff_type",
        "status",
        "employment_type",
        "gender",
    )

    search_fields = (
        "employee_id",
        "first_name",
        "last_name",
        "phone",
        "email",
        "department",
        "designation",
    )

    readonly_fields = (
        "employee_id",
        "created_at",
        "updated_at",
    )