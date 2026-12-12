from rest_framework.routers import DefaultRouter

from .views import (
    StaffViewSet,
    StaffDepartmentViewSet,
    StaffLeaveViewSet
)


router = DefaultRouter()


# =========================================================
# STAFF
# =========================================================

router.register(
    "staff",
    StaffViewSet,
    basename="staff",
)


# =========================================================
# STAFF DEPARTMENTS
# =========================================================

router.register(
    "staff-departments",
    StaffDepartmentViewSet,
    basename="staff-departments",
)

# =========================================================
# STAFF LEAVES
# =========================================================

router.register(
    "staff-leaves",
    StaffLeaveViewSet,
    basename="staff-leaves",
)


urlpatterns = router.urls