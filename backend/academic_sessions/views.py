from django.db import transaction

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AcademicSession
from .serializers import AcademicSessionSerializer


class AcademicSessionListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        sessions = AcademicSession.objects.all()

        serializer = AcademicSessionSerializer(
            sessions,
            many=True
        )

        return Response(
            {
                "success": True,
                "count": sessions.count(),
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request):
        serializer = AcademicSessionSerializer(
            data=request.data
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

        session_status = serializer.validated_data.get(
            "status",
            "upcoming"
        )

        if session_status == "active":
            AcademicSession.objects.filter(
                status="active"
            ).update(
                status="completed"
            )

        session = serializer.save()

        return Response(
            {
                "success": True,
                "message":
                    "Academic session created successfully.",
                "data":
                    AcademicSessionSerializer(
                        session
                    ).data,
            },
            status=status.HTTP_201_CREATED,
        )


class AcademicSessionDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return AcademicSession.objects.get(pk=pk)
        except AcademicSession.DoesNotExist:
            return None

    def get(self, request, pk):
        session = self.get_object(pk)

        if not session:
            return Response(
                {
                    "success": False,
                    "message":
                        "Academic session not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = AcademicSessionSerializer(
            session
        )

        return Response(
            {
                "success": True,
                "data": serializer.data,
            }
        )

    @transaction.atomic
    def put(self, request, pk):
        session = self.get_object(pk)

        if not session:
            return Response(
                {
                    "success": False,
                    "message":
                        "Academic session not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = AcademicSessionSerializer(
            session,
            data=request.data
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

        session_status = serializer.validated_data.get(
            "status",
            session.status
        )

        if session_status == "active":
            AcademicSession.objects.exclude(
                pk=pk
            ).filter(
                status="active"
            ).update(
                status="completed"
            )

        updated_session = serializer.save()

        return Response(
            {
                "success": True,
                "message":
                    "Academic session updated successfully.",
                "data":
                    AcademicSessionSerializer(
                        updated_session
                    ).data,
            },
            status=status.HTTP_200_OK,
        )

    def delete(self, request, pk):
        session = self.get_object(pk)

        if not session:
            return Response(
                {
                    "success": False,
                    "message":
                        "Academic session not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        session.delete()

        return Response(
            {
                "success": True,
                "message":
                    "Academic session deleted successfully.",
            },
            status=status.HTTP_200_OK,
        )


class SetActiveSessionView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def patch(self, request, pk):
        try:
            session = AcademicSession.objects.get(pk=pk)
        except AcademicSession.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message":
                        "Academic session not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        AcademicSession.objects.exclude(
            pk=pk
        ).filter(
            status="active"
        ).update(
            status="completed"
        )

        session.status = "active"
        session.save(
            update_fields=[
                "status",
                "updated_at"
            ]
        )

        return Response(
            {
                "success": True,
                "message":
                    f"{session.session} is now the active session.",
                "data":
                    AcademicSessionSerializer(
                        session
                    ).data,
            },
            status=status.HTTP_200_OK,
        )

