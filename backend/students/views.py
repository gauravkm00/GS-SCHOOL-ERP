from django.db import transaction

from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Student
from .serializers import StudentSerializer


class StudentListCreateView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    def get(self, request):

        students = (
            Student.objects
            .select_related("house")
            .all()
        )

        serializer = StudentSerializer(
            students,
            many=True,
            context={
                "request": request,
            },
        )

        return Response(
            {
                "success": True,
                "count": students.count(),
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request):

        serializer = StudentSerializer(
            data=request.data,
            context={
                "request": request,
            },
        )

        if serializer.is_valid():

            student = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Student created successfully.",
                    "data": StudentSerializer(
                        student,
                        context={
                            "request": request,
                        },
                    ).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class StudentDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    def get_object(self, pk):

        try:
            return (
                Student.objects
                .select_related("house")
                .get(pk=pk)
            )

        except Student.DoesNotExist:
            return None

    def get(self, request, pk):

        student = self.get_object(pk)

        if not student:

            return Response(
                {
                    "success": False,
                    "message": "Student not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = StudentSerializer(
            student,
            context={
                "request": request,
            },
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

        student = self.get_object(pk)

        if not student:

            return Response(
                {
                    "success": False,
                    "message": "Student not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = StudentSerializer(
            student,
            data=request.data,
            context={
                "request": request,
            },
        )

        if serializer.is_valid():

            student = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "Student updated successfully.",
                    "data": StudentSerializer(
                        student,
                        context={
                            "request": request,
                        },
                    ).data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    @transaction.atomic
    def delete(self, request, pk):

        student = self.get_object(pk)

        if not student:

            return Response(
                {
                    "success": False,
                    "message": "Student not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        student.delete()

        return Response(
            {
                "success": True,
                "message": "Student deleted successfully.",
            },
            status=status.HTTP_200_OK,
        )


class StudentStatusView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    @transaction.atomic
    def patch(self, request, pk):

        try:

            student = Student.objects.get(
                pk=pk
            )

        except Student.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": "Student not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        new_status = request.data.get(
            "status"
        )

        valid_statuses = [
            "active",
            "inactive",
            "left",
        ]

        if new_status not in valid_statuses:

            return Response(
                {
                    "success": False,
                    "message": "Invalid student status.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        student.status = new_status

        student.save(
            update_fields=[
                "status",
                "updated_at",
            ]
        )

        return Response(
            {
                "success": True,
                "message": "Student status updated successfully.",
                "data": StudentSerializer(
                    student,
                    context={
                        "request": request,
                    },
                ).data,
            },
            status=status.HTTP_200_OK,
        )