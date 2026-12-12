from django.db import transaction

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Department
from .serializers import DepartmentSerializer


class DepartmentListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        departments = Department.objects.all()

        serializer = DepartmentSerializer(
            departments,
            many=True,
        )

        return Response(
            {
                "success": True,
                "count": departments.count(),
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request):
        serializer = DepartmentSerializer(
            data=request.data,
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Validation failed.",
                    "errors": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        department = serializer.save()

        return Response(
            {
                "success": True,
                "message":
                    "Department created successfully.",
                "data":
                    DepartmentSerializer(
                        department
                    ).data,
            },
            status=status.HTTP_201_CREATED,
        )


class DepartmentDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return Department.objects.get(pk=pk)
        except Department.DoesNotExist:
            return None

    def get(self, request, pk):
        department = self.get_object(pk)

        if not department:
            return Response(
                {
                    "success": False,
                    "message":
                        "Department not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = DepartmentSerializer(
            department,
        )

        return Response(
            {
                "success": True,
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def put(self, request, pk):
        department = self.get_object(pk)

        if not department:
            return Response(
                {
                    "success": False,
                    "message":
                        "Department not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = DepartmentSerializer(
            department,
            data=request.data,
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Validation failed.",
                    "errors": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        updated_department = serializer.save()

        return Response(
            {
                "success": True,
                "message":
                    "Department updated successfully.",
                "data":
                    DepartmentSerializer(
                        updated_department
                    ).data,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def delete(self, request, pk):
        department = self.get_object(pk)

        if not department:
            return Response(
                {
                    "success": False,
                    "message":
                        "Department not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        department.delete()

        return Response(
            {
                "success": True,
                "message":
                    "Department deleted successfully.",
            },
            status=status.HTTP_200_OK,
        )


class DepartmentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def patch(self, request, pk):
        department = Department.objects.filter(
            pk=pk
        ).first()

        if not department:
            return Response(
                {
                    "success": False,
                    "message":
                        "Department not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        new_status = request.data.get("status")

        if new_status not in [
            "active",
            "inactive",
        ]:
            return Response(
                {
                    "success": False,
                    "message":
                        "Status must be active or inactive.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        department.status = new_status
        department.save(
            update_fields=[
                "status",
                "updated_at",
            ]
        )

        return Response(
            {
                "success": True,
                "message":
                    "Department status updated successfully.",
                "data":
                    DepartmentSerializer(
                        department
                    ).data,
            },
            status=status.HTTP_200_OK,
        )

