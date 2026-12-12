from django.db import transaction
from django.utils import timezone

from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Admission
from .serializers import AdmissionSerializer

from students.models import Student


# =========================================================
# ADMISSION LIST + CREATE
# =========================================================

class AdmissionListCreateView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    # -----------------------------------------------------
    # GET ALL ADMISSIONS
    # -----------------------------------------------------

    def get(self, request):

        admissions = (
            Admission.objects
            .select_related("student")
            .all()
        )

        serializer = AdmissionSerializer(
            admissions,
            many=True,
            context={
                "request": request,
            },
        )

        return Response(
            {
                "success": True,
                "count": admissions.count(),
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    # -----------------------------------------------------
    # CREATE ADMISSION
    # -----------------------------------------------------

    @transaction.atomic
    def post(self, request):

        serializer = AdmissionSerializer(
            data=request.data,
            context={
                "request": request,
            },
        )

        if serializer.is_valid():

            admission = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": (
                        "Admission application "
                        "created successfully."
                    ),
                    "data": AdmissionSerializer(
                        admission,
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


# =========================================================
# ADMISSION DETAIL
# =========================================================

class AdmissionDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    # -----------------------------------------------------
    # GET OBJECT
    # -----------------------------------------------------

    def get_object(self, pk):

        try:

            return (
                Admission.objects
                .select_related("student")
                .get(pk=pk)
            )

        except Admission.DoesNotExist:

            return None

    # -----------------------------------------------------
    # GET SINGLE ADMISSION
    # -----------------------------------------------------

    def get(self, request, pk):

        admission = self.get_object(pk)

        if not admission:

            return Response(
                {
                    "success": False,
                    "message": (
                        "Admission application "
                        "not found."
                    ),
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = AdmissionSerializer(
            admission,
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

    # -----------------------------------------------------
    # UPDATE ADMISSION
    # -----------------------------------------------------

    @transaction.atomic
    def put(self, request, pk):

        admission = self.get_object(pk)

        if not admission:

            return Response(
                {
                    "success": False,
                    "message": (
                        "Admission application "
                        "not found."
                    ),
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # ---------------------------------------------
        # Approved admission should not be edited
        # after student creation.
        # ---------------------------------------------

        if admission.student:

            return Response(
                {
                    "success": False,
                    "message": (
                        "This admission is already "
                        "linked with a student and "
                        "cannot be edited."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = AdmissionSerializer(
            admission,
            data=request.data,
            context={
                "request": request,
            },
        )

        if serializer.is_valid():

            admission = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": (
                        "Admission application "
                        "updated successfully."
                    ),
                    "data": AdmissionSerializer(
                        admission,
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

    # -----------------------------------------------------
    # DELETE ADMISSION
    # -----------------------------------------------------

    @transaction.atomic
    def delete(self, request, pk):

        admission = self.get_object(pk)

        if not admission:

            return Response(
                {
                    "success": False,
                    "message": (
                        "Admission application "
                        "not found."
                    ),
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # ---------------------------------------------
        # Do not delete approved admission
        # linked with student.
        # ---------------------------------------------

        if admission.student:

            return Response(
                {
                    "success": False,
                    "message": (
                        "This admission is linked "
                        "with a student and cannot "
                        "be deleted."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        admission.delete()

        return Response(
            {
                "success": True,
                "message": (
                    "Admission application "
                    "deleted successfully."
                ),
            },
            status=status.HTTP_200_OK,
        )


# =========================================================
# ADMISSION STATUS
# =========================================================

class AdmissionStatusView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    @transaction.atomic
    def patch(self, request, pk):

        try:

            admission = (
                Admission.objects
                .select_related("student")
                .get(pk=pk)
            )

        except Admission.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": (
                        "Admission application "
                        "not found."
                    ),
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # ---------------------------------------------
        # If student already exists
        # ---------------------------------------------

        if admission.student:

            return Response(
                {
                    "success": False,
                    "message": (
                        "This admission is already "
                        "approved and linked with "
                        "a student."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_status = request.data.get("status")

        # ---------------------------------------------
        # Approved should ONLY happen through
        # AdmissionApproveView
        # ---------------------------------------------

        valid_statuses = [
            "pending",
            "under_review",
            "rejected",
            "cancelled",
        ]

        if new_status == "approved":

            return Response(
                {
                    "success": False,
                    "message": (
                        "Please use the approve admission "
                        "action to approve an application "
                        "and create the student."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_status not in valid_statuses:

            return Response(
                {
                    "success": False,
                    "message": "Invalid admission status.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        admission.status = new_status

        # ---------------------------------------------
        # Rejection reason
        # ---------------------------------------------

        if new_status == "rejected":

            rejection_reason = request.data.get(
                "rejection_reason",
                "",
            )

            admission.rejection_reason = (
                rejection_reason.strip()
                if isinstance(rejection_reason, str)
                else ""
            )

        else:

            admission.rejection_reason = ""

        admission.save(
            update_fields=[
                "status",
                "rejection_reason",
                "updated_at",
            ]
        )

        return Response(
            {
                "success": True,
                "message": (
                    "Admission status "
                    "updated successfully."
                ),
                "data": AdmissionSerializer(
                    admission,
                    context={
                        "request": request,
                    },
                ).data,
            },
            status=status.HTTP_200_OK,
        )


# =========================================================
# APPROVE ADMISSION + CREATE STUDENT
# =========================================================

class AdmissionApproveView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    @transaction.atomic
    def post(self, request, pk):

        # -------------------------------------------------
        # GET ADMISSION
        # -------------------------------------------------

        try:

            admission = (
                Admission.objects
                .select_related("student")
                .get(pk=pk)
            )

        except Admission.DoesNotExist:

            return Response(
                {
                    "success": False,
                    "message": (
                        "Admission application "
                        "not found."
                    ),
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # -------------------------------------------------
        # ALREADY LINKED WITH STUDENT
        # -------------------------------------------------

        if admission.student:

            return Response(
                {
                    "success": False,
                    "message": (
                        "Student has already been "
                        "created for this admission."
                    ),
                    "data": {
                        "student_id": admission.student.id,
                        "student_name": (
                            admission.student.full_name
                        ),
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # ALREADY APPROVED
        # -------------------------------------------------

        if admission.status == "approved":

            return Response(
                {
                    "success": False,
                    "message": (
                        "This admission is already "
                        "approved."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # CANCELLED ADMISSION
        # -------------------------------------------------

        if admission.status == "cancelled":

            return Response(
                {
                    "success": False,
                    "message": (
                        "Cancelled admission cannot "
                        "be approved."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # -------------------------------------------------
        # REJECTED ADMISSION
        # -------------------------------------------------

        if admission.status == "rejected":

            return Response(
                {
                    "success": False,
                    "message": (
                        "Rejected admission cannot "
                        "be approved directly."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # =================================================
        # CREATE STUDENT
        # =================================================

        student = Student.objects.create(

            # ---------------------------------------------
            # BASIC DETAILS
            # ---------------------------------------------

            first_name=admission.first_name,

            last_name=admission.last_name,

            gender=admission.gender,

            date_of_birth=admission.date_of_birth,

            # ---------------------------------------------
            # SCHOOL DETAILS
            # ---------------------------------------------

            admission_date=timezone.localdate(),

            class_name=admission.applying_class,

            section=admission.applying_section,

            # ---------------------------------------------
            # GUARDIAN DETAILS
            # ---------------------------------------------

            guardian_name=admission.guardian_name,

            guardian_relation=admission.guardian_relation,

            guardian_phone=admission.guardian_phone,

            guardian_email=admission.guardian_email,

            # ---------------------------------------------
            # CONTACT
            # ---------------------------------------------

            phone=admission.alternate_phone,

            email=admission.guardian_email,

            # ---------------------------------------------
            # ADDRESS
            # ---------------------------------------------

            address=admission.address,

            city=admission.city,

            state=admission.state,

            pincode=admission.pincode,

            # ---------------------------------------------
            # STATUS
            # ---------------------------------------------

            status="active",
        )

        # =================================================
        # COPY PHOTO
        # =================================================

        if admission.photo:

            student.photo = admission.photo

            student.save(
                update_fields=[
                    "photo",
                    "updated_at",
                ]
            )

        # =================================================
        # LINK ADMISSION WITH STUDENT
        # =================================================

        admission.student = student

        admission.status = "approved"

        admission.approved_at = timezone.now()

        admission.rejection_reason = ""

        admission.save(
            update_fields=[
                "student",
                "status",
                "approved_at",
                "rejection_reason",
                "updated_at",
            ]
        )

        # =================================================
        # RESPONSE
        # =================================================

        return Response(
            {
                "success": True,
                "message": (
                    "Admission approved and "
                    "student created successfully."
                ),
                "data": {
                    "admission": AdmissionSerializer(
                        admission,
                        context={
                            "request": request,
                        },
                    ).data,

                    "student_id": student.id,

                    "admission_number": (
                        student.admission_number
                    ),

                    "student_code": (
                        student.student_id
                    ),

                    "student_name": (
                        student.full_name
                    ),
                },
            },
            status=status.HTTP_200_OK,
        )