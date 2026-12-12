from django.db import models
from django.utils import timezone


class Staff(models.Model):

    STAFF_TYPE_CHOICES = [
        ("teacher", "Teacher"),
        ("non_teaching", "Non-Teaching Staff"),
    ]

    GENDER_CHOICES = [
        ("male", "Male"),
        ("female", "Female"),
        ("other", "Other"),
    ]

    EMPLOYMENT_TYPE_CHOICES = [
        ("permanent", "Permanent"),
        ("temporary", "Temporary"),
        ("contract", "Contract"),
        ("part_time", "Part Time"),
    ]

    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
        ("resigned", "Resigned"),
        ("terminated", "Terminated"),
    ]

    employee_id = models.CharField(
        max_length=50,
        unique=True,
        blank=True
    )

    first_name = models.CharField(
        max_length=100
    )

    last_name = models.CharField(
        max_length=100,
        blank=True
    )

    staff_type = models.CharField(
        max_length=30,
        choices=STAFF_TYPE_CHOICES,
        default="teacher"
    )

    gender = models.CharField(
        max_length=20,
        choices=GENDER_CHOICES,
        blank=True
    )

    date_of_birth = models.DateField(
        null=True,
        blank=True
    )

    phone = models.CharField(
        max_length=20,
        blank=True
    )

    alternate_phone = models.CharField(
        max_length=20,
        blank=True
    )

    email = models.EmailField(
        blank=True
    )

    qualification = models.CharField(
        max_length=200,
        blank=True
    )

    specialization = models.CharField(
        max_length=200,
        blank=True
    )

    department = models.CharField(
        max_length=150,
        blank=True
    )

    designation = models.CharField(
        max_length=150,
        blank=True
    )

    employment_type = models.CharField(
        max_length=30,
        choices=EMPLOYMENT_TYPE_CHOICES,
        default="permanent"
    )

    joining_date = models.DateField(
        null=True,
        blank=True
    )

    salary = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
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

    country = models.CharField(
        max_length=100,
        default="India",
        blank=True
    )

    emergency_contact_name = models.CharField(
        max_length=150,
        blank=True
    )

    emergency_contact_relation = models.CharField(
        max_length=50,
        blank=True
    )

    emergency_contact_phone = models.CharField(
        max_length=20,
        blank=True
    )

    photo = models.ImageField(
        upload_to="staff/photos/",
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="active"
    )

    remarks = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["first_name", "last_name"]
        verbose_name = "Staff"
        verbose_name_plural = "Staff"

    def save(self, *args, **kwargs):

        if not self.employee_id:
            year = timezone.now().year

            last_staff = (
                Staff.objects
                .filter(
                    employee_id__startswith=f"EMP-{year}-"
                )
                .order_by("-id")
                .first()
            )

            if last_staff:
                try:
                    last_number = int(
                        last_staff.employee_id.split("-")[-1]
                    )
                except (ValueError, AttributeError):
                    last_number = 0
            else:
                last_number = 0

            next_number = last_number + 1

            self.employee_id = (
                f"EMP-{year}-{next_number:04d}"
            )

        super().save(*args, **kwargs)

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.employee_id} - {self.full_name}"


# =========================================================
# STAFF DEPARTMENT
# =========================================================

class StaffDepartment(models.Model):

    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
    ]

    name = models.CharField(
        max_length=150,
        unique=True
    )

    code = models.CharField(
        max_length=30,
        unique=True,
        blank=True
    )

    description = models.TextField(
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="active"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["name"]
        verbose_name = "Staff Department"
        verbose_name_plural = "Staff Departments"

    def save(self, *args, **kwargs):

        if self.code:
            self.code = self.code.upper().strip()

        self.name = self.name.strip()

        super().save(*args, **kwargs)

    def __str__(self):
        return (
            f"{self.name} ({self.code})"
            if self.code
            else self.name
        )

# =========================================================
# STAFF LEAVE
# =========================================================

class StaffLeave(models.Model):

    LEAVE_TYPE_CHOICES = [
        ("casual", "Casual Leave"),
        ("sick", "Sick Leave"),
        ("earned", "Earned Leave"),
        ("maternity", "Maternity Leave"),
        ("paternity", "Paternity Leave"),
        ("unpaid", "Unpaid Leave"),
        ("other", "Other Leave"),
    ]

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
        ("cancelled", "Cancelled"),
    ]

    # -----------------------------------------------------
    # STAFF
    # -----------------------------------------------------

    staff = models.ForeignKey(
        Staff,
        on_delete=models.CASCADE,
        related_name="leave_applications",
    )

    # -----------------------------------------------------
    # LEAVE DETAILS
    # -----------------------------------------------------

    leave_type = models.CharField(
        max_length=30,
        choices=LEAVE_TYPE_CHOICES,
    )

    from_date = models.DateField()

    to_date = models.DateField()

    total_days = models.PositiveIntegerField(
        default=1
    )

    reason = models.TextField()

    # -----------------------------------------------------
    # STATUS
    # -----------------------------------------------------

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending",
    )

    # -----------------------------------------------------
    # APPROVAL
    # -----------------------------------------------------

    approved_by = models.ForeignKey(
        Staff,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_staff_leaves",
    )

    approval_remarks = models.TextField(
        blank=True
    )

    # -----------------------------------------------------
    # OTHER REMARKS
    # -----------------------------------------------------

    remarks = models.TextField(
        blank=True
    )

    # -----------------------------------------------------
    # TIMESTAMPS
    # -----------------------------------------------------

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    # -----------------------------------------------------
    # META
    # -----------------------------------------------------

    class Meta:
        ordering = [
            "-from_date",
            "-id",
        ]

        verbose_name = "Staff Leave"
        verbose_name_plural = "Staff Leaves"

    # -----------------------------------------------------
    # SAVE
    # -----------------------------------------------------

    def save(self, *args, **kwargs):

        if self.from_date and self.to_date:
            self.total_days = (
                self.to_date - self.from_date
            ).days + 1

        super().save(*args, **kwargs)

    # -----------------------------------------------------
    # STRING
    # -----------------------------------------------------

    def __str__(self):

        return (
            f"{self.staff.full_name} - "
            f"{self.leave_type} - "
            f"{self.from_date} to {self.to_date}"
        )