from django.db.models import Q

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Staff, StaffDepartment, StaffLeave
from .serializers import (
    StaffSerializer,
    StaffDepartmentSerializer,
    StaffLeaveSerializer,
)


# =========================================================
# STAFF VIEWSET
# =========================================================

class StaffViewSet(viewsets.ModelViewSet):

    serializer_class = StaffSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        queryset = Staff.objects.all()

        # =====================================================
        # SEARCH
        # =====================================================

        search = self.request.query_params.get(
            "search",
            ""
        ).strip()

        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(employee_id__icontains=search)
                | Q(phone__icontains=search)
                | Q(email__icontains=search)
                | Q(department__icontains=search)
                | Q(designation__icontains=search)
            )

        # =====================================================
        # STAFF TYPE
        # teacher / non_teaching
        # =====================================================

        staff_type = self.request.query_params.get(
            "staff_type",
            ""
        ).strip()

        if staff_type:
            queryset = queryset.filter(
                staff_type=staff_type
            )

        # =====================================================
        # STATUS
        # active / inactive / resigned / terminated
        # =====================================================

        status = self.request.query_params.get(
            "status",
            ""
        ).strip()

        if status:
            queryset = queryset.filter(
                status=status
            )

        # =====================================================
        # EMPLOYMENT TYPE
        # permanent / temporary / contract / part_time
        # =====================================================

        employment_type = self.request.query_params.get(
            "employment_type",
            ""
        ).strip()

        if employment_type:
            queryset = queryset.filter(
                employment_type=employment_type
            )

        # =====================================================
        # DEPARTMENT
        # =====================================================

        department = self.request.query_params.get(
            "department",
            ""
        ).strip()

        if department:
            queryset = queryset.filter(
                department__icontains=department
            )

        # =====================================================
        # ORDERING
        # =====================================================

        return queryset.order_by(
            "first_name",
            "last_name"
        )


# =========================================================
# STAFF DEPARTMENT VIEWSET
# =========================================================

class StaffDepartmentViewSet(viewsets.ModelViewSet):

    serializer_class = StaffDepartmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        queryset = StaffDepartment.objects.all()

        # =====================================================
        # SEARCH
        # =====================================================

        search = self.request.query_params.get(
            "search",
            ""
        ).strip()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(code__icontains=search)
                | Q(description__icontains=search)
            )

        # =====================================================
        # STATUS
        # active / inactive
        # =====================================================

        status = self.request.query_params.get(
            "status",
            ""
        ).strip()

        if status:
            queryset = queryset.filter(
                status=status
            )

        # =====================================================
        # ORDERING
        # =====================================================

        return queryset.order_by("name")
# =========================================================
# STAFF LEAVE VIEWSET
# =========================================================

class StaffLeaveViewSet(viewsets.ModelViewSet):

    serializer_class = StaffLeaveSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        queryset = (
            StaffLeave.objects
            .select_related(
                "staff",
                "approved_by",
            )
            .all()
        )

        # -------------------------------------------------
        # SEARCH
        # -------------------------------------------------

        search = self.request.query_params.get(
            "search",
            ""
        ).strip()

        if search:

            queryset = queryset.filter(
                Q(staff__first_name__icontains=search)
                | Q(staff__last_name__icontains=search)
                | Q(staff__employee_id__icontains=search)
                | Q(reason__icontains=search)
            )

        # -------------------------------------------------
        # STAFF
        # -------------------------------------------------

        staff = self.request.query_params.get(
            "staff",
            ""
        ).strip()

        if staff:

            queryset = queryset.filter(
                staff_id=staff
            )

        # -------------------------------------------------
        # LEAVE TYPE
        # -------------------------------------------------

        leave_type = self.request.query_params.get(
            "leave_type",
            ""
        ).strip()

        if leave_type:

            queryset = queryset.filter(
                leave_type=leave_type
            )

        # -------------------------------------------------
        # STATUS
        # -------------------------------------------------

        status = self.request.query_params.get(
            "status",
            ""
        ).strip()

        if status:

            queryset = queryset.filter(
                status=status
            )

        # -------------------------------------------------
        # DATE RANGE
        # -------------------------------------------------

        from_date = self.request.query_params.get(
            "from_date",
            ""
        ).strip()

        if from_date:

            queryset = queryset.filter(
                from_date__gte=from_date
            )

        to_date = self.request.query_params.get(
            "to_date",
            ""
        ).strip()

        if to_date:

            queryset = queryset.filter(
                to_date__lte=to_date
            )

        # -------------------------------------------------
        # ORDERING
        # -------------------------------------------------

        return queryset.order_by(
            "-from_date",
            "-id"
        )    