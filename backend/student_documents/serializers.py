from rest_framework import serializers

from .models import StudentDocument


class StudentDocumentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(
        source="student.full_name",
        read_only=True,
    )

    admission_number = serializers.CharField(
        source="student.admission_number",
        read_only=True,
    )

    document_type_display = serializers.CharField(
        source="get_document_type_display",
        read_only=True,
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    uploaded_by_name = serializers.SerializerMethodField()
    verified_by_name = serializers.SerializerMethodField()

    class Meta:
        model = StudentDocument

        fields = [
            "id",

            # Student
            "student",
            "student_name",
            "admission_number",

            # Document
            "document_type",
            "document_type_display",
            "title",
            "file",
            "academic_session",
            "description",

            # Verification
            "status",
            "status_display",
            "remarks",

            # Users
            "uploaded_by",
            "uploaded_by_name",
            "verified_by",
            "verified_by_name",
            "verified_at",

            # Dates
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "student_name",
            "admission_number",
            "document_type_display",
            "status_display",
            "uploaded_by",
            "uploaded_by_name",
            "verified_by",
            "verified_by_name",
            "verified_at",
            "created_at",
            "updated_at",
        ]

    def get_uploaded_by_name(self, obj):
        if not obj.uploaded_by:
            return None

        return (
            obj.uploaded_by.get_full_name()
            or obj.uploaded_by.username
        )

    def get_verified_by_name(self, obj):
        if not obj.verified_by:
            return None

        return (
            obj.verified_by.get_full_name()
            or obj.verified_by.username
        )