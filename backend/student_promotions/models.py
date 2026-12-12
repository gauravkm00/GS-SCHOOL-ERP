from django.db import models
from django.utils import timezone

from students.models import Student


class StudentPromotion(models.Model):

    STATUS_CHOICES = [
        ("promoted", "Promoted"),
        ("cancelled", "Cancelled"),
    ]

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="promotion_history",
    )

    # Previous academic information
    from_session = models.CharField(
        max_length=50,
    )

    from_class = models.CharField(
        max_length=100,
    )

    from_section = models.CharField(
        max_length=50,
        blank=True,
    )

    # New academic information
    to_session = models.CharField(
        max_length=50,
    )

    to_class = models.CharField(
        max_length=100,
    )

    to_section = models.CharField(
        max_length=50,
        blank=True,
    )

    promotion_date = models.DateField(
        default=timezone.localdate,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="promoted",
    )

    remarks = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-promotion_date", "-id"]

        verbose_name = "Student Promotion"
        verbose_name_plural = "Student Promotions"

        constraints = [
            models.UniqueConstraint(
                fields=[
                    "student",
                    "to_session",
                ],
                name="unique_student_promotion_session",
            )
        ]

    def __str__(self):
        return (
            f"{self.student.full_name} - "
            f"{self.from_class} → {self.to_class} "
            f"({self.to_session})"
        )