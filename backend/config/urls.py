"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path


urlpatterns = [
    path(
        "admin/",
        admin.site.urls,
    ),

    # Authentication
    path(
        "api/auth/",
        include("accounts.urls"),
    ),

    # School
    path(
        "api/school/",
        include("schools.urls"),
    ),
    # Academic Sessions
    path(
        "api/school/academic-sessions/",
        include("academic_sessions.urls"),
    ),
    # Departments
    path(
        "api/school/departments/",
        include("departments.urls"),
    ),
    # Houses
    path(
        "api/school/houses/",
        include("houses.urls"),
    ),
    # Students
    path(
        "api/school/students/",
        include("students.urls"),
    ),
    # Admissions
  # Admissions
path(
    "api/school/",
    include("admissions.urls"),
),
path(
    "api/school/",
    include("student_promotions.urls"),
),
path(
    "api/school/",
    include("student_documents.urls"),
),
path(
    "api/school/",
    include("alumni.urls"),
),
   path(
        "api/school/",
        include("parents.urls"),
    ),
    path(
        "api/school/",
        include("staff.urls")
    ),

]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )





