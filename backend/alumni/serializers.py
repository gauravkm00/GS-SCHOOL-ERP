from rest_framework import serializers

from .models import Alumni


class AlumniSerializer(serializers.ModelSerializer):

    # Student information
    student_name = serializers.CharField(
        source="student.full_name",
        read_only=True,
    )

    admission_number = serializers.CharField(
        source="student.admission_number",
        read_only=True,
    )

    student_id = serializers.CharField(
        source="student.student_id",
        read_only=True,
    )

    # Display labels
    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    class Meta:
        model = Alumni

        fields = [
            "id",

            # Student
            "student",
            "student_name",
            "admission_number",
            "student_id",

            # Academic / Leaving
            "passing_session",
            "passing_class",
            "leaving_date",
            "leaving_reason",
            "status",
            "status_display",

            # Career
            "current_occupation",
            "organization",
            "designation",

            # Higher Education
            "higher_education",
            "college_university",

            # Location
            "city",
            "state",
            "country",

            # Contact
            "phone",
            "email",
            "linkedin_url",
            "website_url",

            # Additional
            "remarks",

            # Timestamps
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "student_name",
            "admission_number",
            "student_id",
            "status_display",
            "created_at",
            "updated_at",
        ]