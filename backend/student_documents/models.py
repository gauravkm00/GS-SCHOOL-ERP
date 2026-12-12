from django.conf import settings
from django.db import models

from students.models import Student


class StudentDocument(models.Model):

    DOCUMENT_TYPE_CHOICES = [
        ("birth_certificate", "Birth Certificate"),
        ("aadhaar_card", "Aadhaar Card"),
        ("transfer_certificate", "Transfer Certificate"),
        ("previous_marksheet", "Previous School Marksheet"),
        ("migration_certificate", "Migration Certificate"),
        ("character_certificate", "Character Certificate"),
        ("caste_certificate", "Caste Certificate"),
        ("income_certificate", "Income Certificate"),
        ("domicile_certificate", "Domicile Certificate"),
        ("passport_photo", "Passport Photo"),
        ("student_id_card", "Student ID Card"),
        ("medical_certificate", "Medical Certificate"),
        ("other", "Other"),
    ]

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("verified", "Verified"),
        ("rejected", "Rejected"),
    ]

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="documents",
    )

    document_type = models.CharField(
        max_length=50,
        choices=DOCUMENT_TYPE_CHOICES,
    )

    title = models.CharField(
        max_length=200,
        blank=True,
    )

    file = models.FileField(
        upload_to="student_documents/%Y/%m/",
    )

    academic_session = models.CharField(
        max_length=20,
        blank=True,
    )

    description = models.TextField(
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending",
    )

    remarks = models.TextField(
        blank=True,
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_student_documents",
    )

    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_student_documents",
    )

    verified_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Student Document"
        verbose_name_plural = "Student Documents"

    def __str__(self):
        return (
            f"{self.student.full_name} - "
            f"{self.get_document_type_display()}"
        )