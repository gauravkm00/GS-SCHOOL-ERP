from django.db import models
from django.utils import timezone


class Admission(models.Model):

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("under_review", "Under Review"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
        ("cancelled", "Cancelled"),
    ]

    GENDER_CHOICES = [
        ("male", "Male"),
        ("female", "Female"),
        ("other", "Other"),
    ]

    APPLICATION_TYPE_CHOICES = [
        ("new", "New Admission"),
        ("transfer", "Transfer"),
    ]

    # =========================================================
    # APPLICATION INFORMATION
    # =========================================================

    application_number = models.CharField(
        max_length=30,
        unique=True,
        blank=True,
    )

    application_date = models.DateField(
        default=timezone.localdate,
    )

    application_type = models.CharField(
        max_length=20,
        choices=APPLICATION_TYPE_CHOICES,
        default="new",
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending",
    )

    # =========================================================
    # STUDENT INFORMATION
    # =========================================================

    first_name = models.CharField(
        max_length=100,
    )

    last_name = models.CharField(
        max_length=100,
        blank=True,
    )

    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
    )

    date_of_birth = models.DateField(
        null=True,
        blank=True,
    )

    applying_class = models.CharField(
        max_length=50,
    )

    applying_section = models.CharField(
        max_length=20,
        blank=True,
    )

    previous_school = models.CharField(
        max_length=255,
        blank=True,
    )

    previous_class = models.CharField(
        max_length=50,
        blank=True,
    )

    # =========================================================
    # PARENT / GUARDIAN
    # =========================================================

    guardian_name = models.CharField(
        max_length=150,
    )

    guardian_relation = models.CharField(
        max_length=50,
        blank=True,
    )

    guardian_phone = models.CharField(
        max_length=20,
    )

    guardian_email = models.EmailField(
        blank=True,
    )

    alternate_phone = models.CharField(
        max_length=20,
        blank=True,
    )

    # =========================================================
    # ADDRESS
    # =========================================================

    address = models.TextField(
        blank=True,
    )

    city = models.CharField(
        max_length=100,
        blank=True,
    )

    state = models.CharField(
        max_length=100,
        blank=True,
    )

    pincode = models.CharField(
        max_length=10,
        blank=True,
    )

    # =========================================================
    # PHOTO
    # =========================================================

    photo = models.ImageField(
        upload_to="admissions/",
        null=True,
        blank=True,
    )

    # =========================================================
    # DOCUMENTS
    # =========================================================

    birth_certificate = models.FileField(
        upload_to="admissions/documents/",
        null=True,
        blank=True,
    )

    previous_school_certificate = models.FileField(
        upload_to="admissions/documents/",
        null=True,
        blank=True,
    )

    transfer_certificate = models.FileField(
        upload_to="admissions/documents/",
        null=True,
        blank=True,
    )

    id_proof = models.FileField(
        upload_to="admissions/documents/",
        null=True,
        blank=True,
    )

    other_document = models.FileField(
        upload_to="admissions/documents/",
        null=True,
        blank=True,
    )

    # =========================================================
    # APPROVAL INFORMATION
    # =========================================================

    remarks = models.TextField(
        blank=True,
    )

    rejection_reason = models.TextField(
        blank=True,
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    # Student created after admission approval
    student = models.OneToOneField(
        "students.Student",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="admission_record",
    )

    # =========================================================
    # TIMESTAMPS
    # =========================================================

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-id"]

    def save(self, *args, **kwargs):

        if not self.application_number:
            year = timezone.localdate().year

            last_admission = (
                Admission.objects
                .filter(
                    application_number__startswith=f"ADM-{year}-"
                )
                .order_by("-id")
                .first()
            )

            if last_admission:
                try:
                    last_number = int(
                        last_admission.application_number.split("-")[-1]
                    )
                except (ValueError, IndexError):
                    last_number = 0
            else:
                last_number = 0

            self.application_number = (
                f"ADM-{year}-{last_number + 1:04d}"
            )

        super().save(*args, **kwargs)

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.application_number} - {self.full_name}"