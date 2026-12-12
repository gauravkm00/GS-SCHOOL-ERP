from rest_framework import serializers

from .models import StudentPromotion


class StudentPromotionSerializer(
    serializers.ModelSerializer
):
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

    class Meta:
        model = StudentPromotion

        fields = [
            "id",
            "student",
            "student_name",
            "admission_number",
            "student_id",

            "from_session",
            "from_class",
            "from_section",

            "to_session",
            "to_class",
            "to_section",

            "promotion_date",
            "status",
            "remarks",

            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "student_name",
            "admission_number",
            "student_id",
            "created_at",
            "updated_at",
        ]