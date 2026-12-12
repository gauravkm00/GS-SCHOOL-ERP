from rest_framework import serializers

from .models import House


class HouseSerializer(serializers.ModelSerializer):

    class Meta:
        model = House

        fields = [
            "id",
            "name",
            "code",
            "color",
            "house_master",
            "description",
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
                "House name is required."
            )

        return value

    def validate_code(self, value):
        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "House code is required."
            )

        return value

    def validate_color(self, value):
        return value.strip()

    def validate_house_master(self, value):
        return value.strip()

    def validate_description(self, value):
        return value.strip()
