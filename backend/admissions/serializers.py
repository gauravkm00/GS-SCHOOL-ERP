from rest_framework import serializers

from .models import Admission


class AdmissionSerializer(serializers.ModelSerializer):

    full_name = serializers.ReadOnlyField()

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    application_type_display = serializers.CharField(
        source="get_application_type_display",
        read_only=True,
    )

    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Admission

        fields = [
            "id",
            "application_number",
            "application_date",
            "application_type",
            "application_type_display",
            "status",
            "status_display",

            "first_name",
            "last_name",
            "full_name",
            "gender",
            "date_of_birth",
            "applying_class",
            "applying_section",

            "previous_school",
            "previous_class",

            "guardian_name",
            "guardian_relation",
            "guardian_phone",
            "guardian_email",
            "alternate_phone",

            "address",
            "city",
            "state",
            "pincode",

            "photo",

            "birth_certificate",
            "previous_school_certificate",
            "transfer_certificate",
            "id_proof",
            "other_document",

            "remarks",
            "rejection_reason",
            "approved_at",

            "student",
            "student_name",

            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "application_number",
            "application_type_display",
            "status_display",
            "full_name",
            "approved_at",
            "student",
            "student_name",
            "created_at",
            "updated_at",
        ]

    def get_student_name(self, obj):
        if obj.student:
            return obj.student.full_name
        return None

    def validate_first_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "First name is required."
            )

        return value

    def validate_last_name(self, value):
        return value.strip()

    def validate_guardian_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Guardian name is required."
            )

        return value

    def validate_guardian_phone(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Guardian phone is required."
            )

        return value

    def validate_applying_class(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Applying class is required."
            )

        return value