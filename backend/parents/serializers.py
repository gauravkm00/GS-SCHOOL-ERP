from rest_framework import serializers

from .models import Parent, ParentStudent


class ParentStudentSerializer(serializers.ModelSerializer):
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

    relation_display = serializers.CharField(
        source="get_relation_display",
        read_only=True,
    )

    class Meta:
        model = ParentStudent

        fields = [
            "id",
            "parent",
            "student",
            "student_name",
            "admission_number",
            "student_id",
            "relation",
            "relation_display",
            "is_primary",
            "is_emergency_contact",
            "remarks",
        ]

        read_only_fields = [
            "id",
            "student_name",
            "admission_number",
            "student_id",
            "relation_display",
        ]


class ParentSerializer(serializers.ModelSerializer):

    full_name = serializers.ReadOnlyField()

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    students = serializers.SerializerMethodField()

    class Meta:
        model = Parent

        fields = [
            "id",
            "first_name",
            "last_name",
            "full_name",
            "gender",
            "phone",
            "alternate_phone",
            "email",
            "occupation",
            "organization",
            "qualification",
            "address",
            "city",
            "state",
            "country",
            "pincode",
            "emergency_contact_name",
            "emergency_contact_phone",
            "remarks",
            "status",
            "status_display",
            "students",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "full_name",
            "status_display",
            "students",
            "created_at",
            "updated_at",
        ]

    def get_students(self, obj):
        relationships = (
            obj.student_links
            .select_related("student")
            .all()
        )

        return ParentStudentSerializer(
            relationships,
            many=True,
        ).data