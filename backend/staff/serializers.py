from rest_framework import serializers

from .models import Staff, StaffDepartment, StaffLeave
 

# =========================================================
# STAFF SERIALIZER
# =========================================================

class StaffSerializer(serializers.ModelSerializer):

    full_name = serializers.ReadOnlyField()

    staff_type_display = serializers.CharField(
        source="get_staff_type_display",
        read_only=True,
    )

    gender_display = serializers.CharField(
        source="get_gender_display",
        read_only=True,
    )

    employment_type_display = serializers.CharField(
        source="get_employment_type_display",
        read_only=True,
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    photo_url = serializers.SerializerMethodField()

    class Meta:
        model = Staff

        fields = [
            "id",

            # Identity
            "employee_id",
            "first_name",
            "last_name",
            "full_name",

            # Staff Type
            "staff_type",
            "staff_type_display",

            # Personal
            "gender",
            "gender_display",
            "date_of_birth",

            # Contact
            "phone",
            "alternate_phone",
            "email",

            # Professional
            "qualification",
            "specialization",
            "department",
            "designation",
            "employment_type",
            "employment_type_display",
            "joining_date",
            "salary",

            # Address
            "address",
            "city",
            "state",
            "pincode",
            "country",

            # Emergency Contact
            "emergency_contact_name",
            "emergency_contact_relation",
            "emergency_contact_phone",

            # Photo
            "photo",
            "photo_url",

            # Status
            "status",
            "status_display",
            "remarks",

            # Timestamps
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "employee_id",
            "full_name",
            "staff_type_display",
            "gender_display",
            "employment_type_display",
            "status_display",
            "photo_url",
            "created_at",
            "updated_at",
        ]

    def get_photo_url(self, obj):
        request = self.context.get("request")

        if not obj.photo:
            return None

        url = obj.photo.url

        if request:
            return request.build_absolute_uri(url)

        return url


# =========================================================
# STAFF DEPARTMENT SERIALIZER
# =========================================================

class StaffDepartmentSerializer(serializers.ModelSerializer):

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    class Meta:
        model = StaffDepartment

        fields = [
            "id",
            "name",
            "code",
            "description",
            "status",
            "status_display",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status_display",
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
        return value.strip().upper()
# =========================================================
# STAFF LEAVE SERIALIZER
# =========================================================

class StaffLeaveSerializer(serializers.ModelSerializer):

    # -----------------------------------------------------
    # STAFF DISPLAY
    # -----------------------------------------------------

    staff_name = serializers.CharField(
        source="staff.full_name",
        read_only=True,
    )

    employee_id = serializers.CharField(
        source="staff.employee_id",
        read_only=True,
    )

    # -----------------------------------------------------
    # APPROVED BY DISPLAY
    # -----------------------------------------------------

    approved_by_name = serializers.CharField(
        source="approved_by.full_name",
        read_only=True,
        allow_null=True,
    )

    # -----------------------------------------------------
    # DISPLAY VALUES
    # -----------------------------------------------------

    leave_type_display = serializers.CharField(
        source="get_leave_type_display",
        read_only=True,
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    # -----------------------------------------------------
    # META
    # -----------------------------------------------------

    class Meta:

        model = StaffLeave

        fields = [
            "id",

            # Staff
            "staff",
            "staff_name",
            "employee_id",

            # Leave
            "leave_type",
            "leave_type_display",
            "from_date",
            "to_date",
            "total_days",
            "reason",

            # Status
            "status",
            "status_display",

            # Approval
            "approved_by",
            "approved_by_name",
            "approval_remarks",

            # Other
            "remarks",

            # Timestamps
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "staff_name",
            "employee_id",
            "leave_type_display",
            "total_days",
            "status_display",
            "approved_by_name",
            "created_at",
            "updated_at",
        ]

    # -----------------------------------------------------
    # VALIDATION
    # -----------------------------------------------------

    def validate(self, attrs):

        from_date = attrs.get(
            "from_date",
            getattr(
                self.instance,
                "from_date",
                None
            )
        )

        to_date = attrs.get(
            "to_date",
            getattr(
                self.instance,
                "to_date",
                None
            )
        )

        status = attrs.get(
            "status",
            getattr(
                self.instance,
                "status",
                "pending"
            )
        )

        approved_by = attrs.get(
            "approved_by",
            getattr(
                self.instance,
                "approved_by",
                None
            )
        )

# -------------------------------------------------
# DATE VALIDATION
# -------------------------------------------------

        if from_date and to_date:

            if to_date < from_date:

                raise serializers.ValidationError({
                    "to_date": (
                        "To date cannot be earlier "
                        "than from date."
                    )
                })

        # -------------------------------------------------
        # APPROVAL VALIDATION
        # -------------------------------------------------

        if status in ["approved", "rejected"]:

            if not approved_by:

                raise serializers.ValidationError({
                    "approved_by": (
                        "Approved By is required when "
                        "leave is approved or rejected."
                    )
                })

        return attrs