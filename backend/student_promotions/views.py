from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from students.models import Student

from .models import StudentPromotion
from .serializers import StudentPromotionSerializer


# =========================================================
# PROMOTION LIST / CREATE
# =========================================================

class StudentPromotionListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """
        Return promotion history.
        """

        promotions = (
            StudentPromotion.objects
            .select_related("student")
            .all()
        )

        serializer = StudentPromotionSerializer(
            promotions,
            many=True,
        )

        return Response({
            "success": True,
            "count": promotions.count(),
            "data": serializer.data,
        })

    def post(self, request):
        """
        Create a single promotion.
        """

        student_id = request.data.get("student_id")
        from_session = request.data.get("from_session")
        to_session = request.data.get("to_session")
        to_class = request.data.get("to_class")
        to_section = request.data.get("to_section", "")
        remarks = request.data.get("remarks", "")

        # -------------------------------------------------
        # Required fields
        # -------------------------------------------------

        if not student_id:
            return Response(
                {
                    "success": False,
                    "message": "Student is required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not from_session:
            return Response(
                {
                    "success": False,
                    "message": "Current academic session is required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not to_session:
            return Response(
                {
                    "success": False,
                    "message": "New academic session is required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not to_class:
            return Response(
                {
                    "success": False,
                    "message": "New class is required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Student
        # -------------------------------------------------

        student = get_object_or_404(
            Student,
            pk=student_id,
        )

        # -------------------------------------------------
        # Student status
        # -------------------------------------------------

        if student.status != "active":
            return Response(
                {
                    "success": False,
                    "message": (
                        "Only active students can be promoted."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Same session protection
        # -------------------------------------------------

        if from_session == to_session:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Current and new academic session "
                        "cannot be the same."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Same class/section protection
        # -------------------------------------------------

        if (
            student.class_name == str(to_class)
            and student.section == str(to_section)
        ):
            return Response(
                {
                    "success": False,
                    "message": (
                        "Student is already assigned "
                        "to this class and section."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Duplicate promotion protection
        # -------------------------------------------------

        already_promoted = StudentPromotion.objects.filter(
            student=student,
            to_session=to_session,
            status="promoted",
        ).exists()

        if already_promoted:
            return Response(
                {
                    "success": False,
                    "message": (
                        "This student has already been "
                        "promoted for this academic session."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Create promotion + update student
        # -------------------------------------------------

        with transaction.atomic():

            promotion = StudentPromotion.objects.create(
                student=student,
                from_session=from_session,
                from_class=student.class_name,
                from_section=student.section,
                to_session=to_session,
                to_class=str(to_class),
                to_section=str(to_section),
                remarks=remarks,
            )

            student.class_name = str(to_class)
            student.section = str(to_section)
            student.save(
                update_fields=[
                    "class_name",
                    "section",
                    "updated_at",
                ]
            )

        serializer = StudentPromotionSerializer(
            promotion
        )

        return Response(
            {
                "success": True,
                "message": (
                    "Student promoted successfully."
                ),
                "data": serializer.data,
            },
            status=status.HTTP_201_CREATED,
        )


# =========================================================
# BULK PROMOTION
# =========================================================

class BulkStudentPromotionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        student_ids = request.data.get(
            "student_ids",
            []
        )

        from_session = request.data.get(
            "from_session"
        )

        to_session = request.data.get(
            "to_session"
        )

        to_class = request.data.get(
            "to_class"
        )

        to_section = request.data.get(
            "to_section",
            ""
        )

        remarks = request.data.get(
            "remarks",
            ""
        )

        # -------------------------------------------------
        # Validation
        # -------------------------------------------------

        if not isinstance(student_ids, list):
            return Response(
                {
                    "success": False,
                    "message": (
                        "student_ids must be a list."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not student_ids:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Please select at least one student."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not from_session:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Current academic session is required."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not to_session:
            return Response(
                {
                    "success": False,
                    "message": (
                        "New academic session is required."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not to_class:
            return Response(
                {
                    "success": False,
                    "message": (
                        "New class is required."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if from_session == to_session:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Current and new academic session "
                        "cannot be the same."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Get students
        # -------------------------------------------------

        students = list(
            Student.objects.filter(
                id__in=student_ids
            ).order_by("id")
        )

        # -------------------------------------------------
        # Validate student IDs
        # -------------------------------------------------

        found_ids = {
            student.id
            for student in students
        }

        missing_ids = [
            student_id
            for student_id in student_ids
            if student_id not in found_ids
        ]

        if missing_ids:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Some selected students "
                        "were not found."
                    ),
                    "missing_student_ids": missing_ids,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Validate all students BEFORE transaction
        # -------------------------------------------------

        errors = []

        for student in students:

            if student.status != "active":
                errors.append({
                    "student_id": student.id,
                    "student": student.full_name,
                    "error": (
                        "Only active students "
                        "can be promoted."
                    ),
                })
                continue

            already_promoted = (
                StudentPromotion.objects.filter(
                    student=student,
                    to_session=to_session,
                    status="promoted",
                ).exists()
            )

            if already_promoted:
                errors.append({
                    "student_id": student.id,
                    "student": student.full_name,
                    "error": (
                        "Already promoted for "
                        "this academic session."
                    ),
                })

        if errors:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Promotion validation failed. "
                        "No students were promoted."
                    ),
                    "errors": errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # Atomic bulk promotion
        # -------------------------------------------------

        created_promotions = []

        with transaction.atomic():

            for student in students:

                promotion = StudentPromotion.objects.create(
                    student=student,
                    from_session=from_session,
                    from_class=student.class_name,
                    from_section=student.section,
                    to_session=to_session,
                    to_class=str(to_class),
                    to_section=str(to_section),
                    remarks=remarks,
                )

                student.class_name = str(to_class)
                student.section = str(to_section)

                student.save(
                    update_fields=[
                        "class_name",
                        "section",
                        "updated_at",
                    ]
                )

                created_promotions.append(
                    promotion
                )

        serializer = StudentPromotionSerializer(
            created_promotions,
            many=True,
        )

        return Response(
            {
                "success": True,
                "message": (
                    f"{len(created_promotions)} "
                    "students promoted successfully."
                ),
                "count": len(created_promotions),
                "data": serializer.data,
            },
            status=status.HTTP_201_CREATED,
        )


# =========================================================
# PROMOTION DETAIL
# =========================================================

class StudentPromotionDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        promotion = get_object_or_404(
            StudentPromotion.objects.select_related(
                "student"
            ),
            pk=pk,
        )

        serializer = StudentPromotionSerializer(
            promotion
        )

        return Response({
            "success": True,
            "data": serializer.data,
        })


# =========================================================
# STUDENT PROMOTION HISTORY
# =========================================================

class StudentPromotionHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, student_id):

        student = get_object_or_404(
            Student,
            pk=student_id,
        )

        promotions = (
            StudentPromotion.objects
            .filter(student=student)
            .select_related("student")
            .order_by(
                "-promotion_date",
                "-id",
            )
        )

        serializer = StudentPromotionSerializer(
            promotions,
            many=True,
        )

        return Response({
            "success": True,
            "student": {
                "id": student.id,
                "name": student.full_name,
                "admission_number": (
                    student.admission_number
                ),
                "student_id": student.student_id,
                "current_class": student.class_name,
                "current_section": student.section,
            },
            "count": promotions.count(),
            "data": serializer.data,
        })


# =========================================================
# ELIGIBLE STUDENTS
# =========================================================

class PromotionEligibleStudentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        queryset = (
            Student.objects
            .filter(status="active")
            .order_by(
                "class_name",
                "section",
                "first_name",
                "last_name",
            )
        )

        search = request.query_params.get(
            "search",
            ""
        ).strip()

        class_name = request.query_params.get(
            "class_name",
            ""
        ).strip()

        section = request.query_params.get(
            "section",
            ""
        ).strip()

        if search:
            from django.db.models import Q

            queryset = queryset.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(admission_number__icontains=search)
                | Q(student_id__icontains=search)
            )

        if class_name:
            queryset = queryset.filter(
                class_name=class_name
            )

        if section:
            queryset = queryset.filter(
                section=section
            )

        data = []

        for student in queryset:

            data.append({
                "id": student.id,
                "student_id": student.student_id,
                "admission_number": (
                    student.admission_number
                ),
                "name": student.full_name,
                "first_name": student.first_name,
                "last_name": student.last_name,
                "class_name": student.class_name,
                "section": student.section,
                "gender": student.gender,
                "photo": (
                    student.photo.url
                    if student.photo
                    else None
                ),
                "status": student.status,
            })

        return Response({
            "success": True,
            "count": len(data),
            "data": data,
        })