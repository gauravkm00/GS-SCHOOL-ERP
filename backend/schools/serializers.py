from rest_framework import serializers

from .models import SchoolProfile


class SchoolProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = SchoolProfile
        fields = [
            "id",
            "school_name",
            "school_code",
            "registration_number",
            "affiliation",
            "address",
            "city",
            "state",
            "pincode",
            "phone",
            "email",
            "website",
            "principal_name",
            "logo",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_school_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "School name is required."
            )

        return value

    def validate_school_code(self, value):
        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "School code is required."
            )

        return value

    def validate_pincode(self, value):
        value = value.strip()

        if value and (
            len(value) != 6 or not value.isdigit()
        ):
            raise serializers.ValidationError(
                "Pincode must contain exactly 6 digits."
            )

        return value

