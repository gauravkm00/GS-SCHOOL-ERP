from django.db import models

from students.models import Student


class Alumni(models.Model):

    STATUS_CHOICES = [
        ("passed_out", "Passed Out"),
        ("transferred", "Transferred"),
        ("left_school", "Left School"),
        ("inactive", "Inactive"),
    ]

    # One student can have one alumni profile
    student = models.OneToOneField(
        Student,
        on_delete=models.CASCADE,
        related_name="alumni_profile",
    )

    # Leaving / Academic Information
    passing_session = models.CharField(
        max_length=20,
        blank=True,
    )

    passing_class = models.CharField(
        max_length=100,
        blank=True,
    )

    leaving_date = models.DateField(
        null=True,
        blank=True,
    )

    leaving_reason = models.CharField(
        max_length=255,
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="passed_out",
    )

    # Career Information
    current_occupation = models.CharField(
        max_length=150,
        blank=True,
    )

    organization = models.CharField(
        max_length=200,
        blank=True,
    )

    designation = models.CharField(
        max_length=150,
        blank=True,
    )

    # Higher Education
    higher_education = models.CharField(
        max_length=200,
        blank=True,
    )

    college_university = models.CharField(
        max_length=200,
        blank=True,
    )

    # Current Location
    city = models.CharField(
        max_length=100,
        blank=True,
    )

    state = models.CharField(
        max_length=100,
        blank=True,
    )

    country = models.CharField(
        max_length=100,
        blank=True,
        default="India",
    )

    # Contact Information
    phone = models.CharField(
        max_length=20,
        blank=True,
    )

    email = models.EmailField(
        blank=True,
    )

    linkedin_url = models.URLField(
        blank=True,
    )

    website_url = models.URLField(
        blank=True,
    )

    # Additional Information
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
        ordering = [
            "-created_at",
        ]

        verbose_name = "Alumni"
        verbose_name_plural = "Alumni"

    def __str__(self):
        return (
            f"{self.student.full_name} - "
            f"{self.passing_session or 'Alumni'}"
        )