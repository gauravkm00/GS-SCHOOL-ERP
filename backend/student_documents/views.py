from django.utils import timezone

from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser, JSONParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import StudentDocument
from .serializers import StudentDocumentSerializer


class StudentDocumentListCreateView(APIView):
    """
    GET  -> List all student documents
    POST -> Upload a new student document
    """

    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        documents = StudentDocument.objects.select_related(
            "student",
            "uploaded_by",
            "verified_by",
        ).all()

        # -----------------------------
        # Filters
        # -----------------------------

        student_id = request.query_params.get("student")
        document_type = request.query_params.get("document_type")
        document_status = request.query_params.get("status")
        academic_session = request.query_params.get("academic_session")
        search = request.query_params.get("search")

        if student_id:
            documents = documents.filter(student_id=student_id)

        if document_type:
            documents = documents.filter(
                document_type=document_type
            )

        if document_status:
            documents = documents.filter(
                status=document_status
            )

        if academic_session:
            documents = documents.filter(
                academic_session=academic_session
            )

        if search:
            documents = documents.filter(
                student__first_name__icontains=search
            ) | documents.filter(
                student__last_name__icontains=search
            ) | documents.filter(
                student__admission_number__icontains=search
            ) | documents.filter(
                title__icontains=search
            )

        serializer = StudentDocumentSerializer(
            documents,
            many=True,
            context={"request": request},
        )

        return Response(serializer.data)

    def post(self, request):
        serializer = StudentDocumentSerializer(
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            document = serializer.save(
                uploaded_by=request.user,
                status="pending",
            )

            return Response(
                StudentDocumentSerializer(
                    document,
                    context={"request": request},
                ).data,
                status=status.HTTP_201_CREATED,
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )


class StudentDocumentDetailView(APIView):
    """
    GET    -> Document details
    PUT    -> Complete update
    PATCH  -> Partial update
    DELETE -> Delete document
    """

    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self, pk):
        try:
            return StudentDocument.objects.select_related(
                "student",
                "uploaded_by",
                "verified_by",
            ).get(pk=pk)
        except StudentDocument.DoesNotExist:
            return None

    def get(self, request, pk):
        document = self.get_object(pk)

        if not document:
            return Response(
                {"detail": "Document not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = StudentDocumentSerializer(
            document,
            context={"request": request},
        )

        return Response(serializer.data)

    def put(self, request, pk):
        document = self.get_object(pk)

        if not document:
            return Response(
                {"detail": "Document not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = StudentDocumentSerializer(
            document,
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            document = serializer.save()

            return Response(
                StudentDocumentSerializer(
                    document,
                    context={"request": request},
                ).data
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    def patch(self, request, pk):
        document = self.get_object(pk)

        if not document:
            return Response(
                {"detail": "Document not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = StudentDocumentSerializer(
            document,
            data=request.data,
            partial=True,
            context={"request": request},
        )

        if serializer.is_valid():
            document = serializer.save()

            return Response(
                StudentDocumentSerializer(
                    document,
                    context={"request": request},
                ).data
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    def delete(self, request, pk):
        document = self.get_object(pk)

        if not document:
            return Response(
                {"detail": "Document not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Delete physical file also
        if document.file:
            document.file.delete(save=False)

        document.delete()

        return Response(
            {"detail": "Document deleted successfully."},
            status=status.HTTP_204_NO_CONTENT,
        )


class StudentDocumentStudentListView(APIView):
    """
    GET -> Get all documents belonging to one student.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, student_id):
        documents = StudentDocument.objects.select_related(
            "student",
            "uploaded_by",
            "verified_by",
        ).filter(
            student_id=student_id
        )

        serializer = StudentDocumentSerializer(
            documents,
            many=True,
            context={"request": request},
        )

        return Response(serializer.data)


class StudentDocumentVerifyView(APIView):
    """
    PATCH -> Verify a document.
    """

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            document = StudentDocument.objects.get(pk=pk)
        except StudentDocument.DoesNotExist:
            return Response(
                {"detail": "Document not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        document.status = "verified"
        document.verified_by = request.user
        document.verified_at = timezone.now()

        remarks = request.data.get("remarks")

        if remarks is not None:
            document.remarks = remarks

        document.save()

        return Response(
            StudentDocumentSerializer(
                document,
                context={"request": request},
            ).data
        )


class StudentDocumentRejectView(APIView):
    """
    PATCH -> Reject a document.
    """

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            document = StudentDocument.objects.get(pk=pk)
        except StudentDocument.DoesNotExist:
            return Response(
                {"detail": "Document not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        document.status = "rejected"
        document.verified_by = request.user
        document.verified_at = timezone.now()

        remarks = request.data.get("remarks")

        if remarks is not None:
            document.remarks = remarks

        document.save()

        return Response(
            StudentDocumentSerializer(
                document,
                context={"request": request},
            ).data
        )