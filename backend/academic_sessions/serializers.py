from rest_framework import serializers

from .models import AcademicSession


class AcademicSessionSerializer(
    serializers.ModelSerializer
):
    class Meta:
        model = AcademicSession

        fields = [
            "id",
            "session",
            "start_date",
            "end_date",
            "status",
            "description",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_session(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Academic session is required."
            )

        return value

    def validate(self, attrs):
        start_date = attrs.get(
            "start_date",
            getattr(
                self.instance,
                "start_date",
                None
            )
        )

        end_date = attrs.get(
            "end_date",
            getattr(
                self.instance,
                "end_date",
                None
            )
        )

        if (
            start_date
            and end_date
            and end_date <= start_date
        ):
            raise serializers.ValidationError(
                {
                    "end_date":
                    "End date must be after start date."
                }
            )

        return attrs

