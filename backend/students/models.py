from django.db import models
from django.utils import timezone

from houses.models import House


class Student(models.Model):

    GENDER_CHOICES = [
        ("male", "Male"),
        ("female", "Female"),
        ("other", "Other"),
    ]

    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
        ("left", "Left School"),
    ]

    admission_number = models.CharField(
        max_length=50,
        unique=True,
        blank=True,
    )

    student_id = models.CharField(
        max_length=50,
        unique=True,
        blank=True,
    )

    first_name = models.CharField(
        max_length=100,
    )

    last_name = models.CharField(
        max_length=100,
        blank=True,
    )

    gender = models.CharField(
        max_length=20,
        choices=GENDER_CHOICES,
    )

    date_of_birth = models.DateField(
        null=True,
        blank=True,
    )

    admission_date = models.DateField(
        null=True,
        blank=True,
    )

    # Temporary academic fields.
    # Later these can be connected with Class/Section modules.
    class_name = models.CharField(
        max_length=100,
        blank=True,
    )

    section = models.CharField(
        max_length=50,
        blank=True,
    )

    house = models.ForeignKey(
        House,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )

    # Temporary parent/guardian information.
    # Will be converted to Parent ForeignKey later.
    guardian_name = models.CharField(
        max_length=150,
        blank=True,
    )

    guardian_relation = models.CharField(
        max_length=50,
        blank=True,
    )

    guardian_phone = models.CharField(
        max_length=20,
        blank=True,
    )

    guardian_email = models.EmailField(
        blank=True,
    )

    phone = models.CharField(
        max_length=20,
        blank=True,
    )

    email = models.EmailField(
        blank=True,
    )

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

    photo = models.ImageField(
        upload_to="students/photos/",
        blank=True,
        null=True,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="active",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = [
            "-created_at",
        ]

        verbose_name = "Student"
        verbose_name_plural = "Students"

    def save(self, *args, **kwargs):
        """
        Automatically generate Admission Number and Student ID
        for new students.

        Example:
        ADM-2026-0001
        STU-2026-0001
        """

        if not self.admission_number or not self.student_id:
            year = timezone.now().year

            last_student = (
                Student.objects
                .filter(
                    admission_number__startswith=f"ADM-{year}-"
                )
                .order_by("-id")
                .first()
            )

            if last_student:
                try:
                    last_number = int(
                        last_student.admission_number.split("-")[-1]
                    )
                except (ValueError, AttributeError):
                    last_number = 0
            else:
                last_number = 0

            next_number = last_number + 1

            if not self.admission_number:
                self.admission_number = (
                    f"ADM-{year}-{next_number:04d}"
                )

            if not self.student_id:
                self.student_id = (
                    f"STU-{year}-{next_number:04d}"
                )

        super().save(*args, **kwargs)

    def __str__(self):
        return (
            f"{self.admission_number} - "
            f"{self.first_name} {self.last_name}".strip()
        )

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()