from rest_framework import serializers

from .models import Department


class DepartmentSerializer(
    serializers.ModelSerializer
):
    class Meta:
        model = Department

        fields = [
            "id",
            "name",
            "code",
            "description",
            "head_name",
            "status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Department name is required."
            )

        return value

    def validate_code(self, value):
        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "Department code is required."
            )

        return value

    def validate_head_name(self, value):
        return value.strip()

    def validate_description(self, value):
        return value.strip()

