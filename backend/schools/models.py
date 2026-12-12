from django.db import models


class SchoolProfile(models.Model):
    school_name = models.CharField(
        max_length=200
    )

    school_code = models.CharField(
        max_length=50,
        unique=True
    )

    registration_number = models.CharField(
        max_length=100,
        blank=True
    )

    affiliation = models.CharField(
        max_length=150,
        blank=True
    )

    address = models.TextField(
        blank=True
    )

    city = models.CharField(
        max_length=100,
        blank=True
    )

    state = models.CharField(
        max_length=100,
        blank=True
    )

    pincode = models.CharField(
        max_length=10,
        blank=True
    )

    phone = models.CharField(
        max_length=20,
        blank=True
    )

    email = models.EmailField(
        blank=True
    )

    website = models.URLField(
        blank=True
    )

    principal_name = models.CharField(
        max_length=150,
        blank=True
    )

    logo = models.ImageField(
        upload_to="school/logo/",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        verbose_name = "School Profile"
        verbose_name_plural = "School Profile"
        ordering = ["-id"]

    def __str__(self):
        return self.school_name

