from django.db import models

from students.models import Student


class Parent(models.Model):

    GENDER_CHOICES = [
        ("male", "Male"),
        ("female", "Female"),
        ("other", "Other"),
    ]

    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
    ]

    first_name = models.CharField(max_length=100)

    last_name = models.CharField(
        max_length=100,
        blank=True,
    )

    gender = models.CharField(
        max_length=20,
        choices=GENDER_CHOICES,
        blank=True,
    )

    phone = models.CharField(
        max_length=20,
        blank=True,
    )

    alternate_phone = models.CharField(
        max_length=20,
        blank=True,
    )

    email = models.EmailField(
        blank=True,
    )

    occupation = models.CharField(
        max_length=150,
        blank=True,
    )

    organization = models.CharField(
        max_length=200,
        blank=True,
    )

    qualification = models.CharField(
        max_length=150,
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

    country = models.CharField(
        max_length=100,
        blank=True,
        default="India",
    )

    pincode = models.CharField(
        max_length=10,
        blank=True,
    )

    emergency_contact_name = models.CharField(
        max_length=150,
        blank=True,
    )

    emergency_contact_phone = models.CharField(
        max_length=20,
        blank=True,
    )

    remarks = models.TextField(
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="active",
    )

    students = models.ManyToManyField(
        Student,
        through="ParentStudent",
        related_name="parents",
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["first_name", "last_name"]
        verbose_name = "Parent"
        verbose_name_plural = "Parents"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return self.full_name


class ParentStudent(models.Model):

    RELATION_CHOICES = [
        ("father", "Father"),
        ("mother", "Mother"),
        ("guardian", "Guardian"),
        ("grandfather", "Grandfather"),
        ("grandmother", "Grandmother"),
        ("uncle", "Uncle"),
        ("aunt", "Aunt"),
        ("other", "Other"),
    ]

    parent = models.ForeignKey(
        Parent,
        on_delete=models.CASCADE,
        related_name="student_links",
    )

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="parent_links",
    )

    relation = models.CharField(
        max_length=30,
        choices=RELATION_CHOICES,
    )

    is_primary = models.BooleanField(
        default=False,
    )

    is_emergency_contact = models.BooleanField(
        default=False,
    )

    remarks = models.TextField(
        blank=True,
    )

    class Meta:
        ordering = [
            "-is_primary",
            "parent__first_name",
            "parent__last_name",
        ]

        constraints = [
            models.UniqueConstraint(
                fields=["parent", "student"],
                name="unique_parent_student",
            )
        ]

        verbose_name = "Parent Student Relationship"
        verbose_name_plural = "Parent Student Relationships"

    def __str__(self):
        return (
            f"{self.parent.full_name} - "
            f"{self.student.full_name} "
            f"({self.get_relation_display()})"
        )