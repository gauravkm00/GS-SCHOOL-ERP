from django.contrib import admin

from .models import Admission


@admin.register(Admission)
class AdmissionAdmin(admin.ModelAdmin):

    list_display = [
        "application_number",
        "full_name",
        "applying_class",
        "guardian_phone",
        "status",
        "application_date",
        "student",
    ]

    list_filter = [
        "status",
        "application_type",
        "gender",
        "application_date",
    ]

    search_fields = [
        "application_number",
        "first_name",
        "last_name",
        "guardian_name",
        "guardian_phone",
        "previous_school",
    ]

    readonly_fields = [
        "application_number",
        "approved_at",
        "created_at",
        "updated_at",
    ]