from django.db.models import Q

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Parent, ParentStudent
from .serializers import (
    ParentSerializer,
    ParentStudentSerializer,
)


class ParentListCreateView(generics.ListCreateAPIView):

    serializer_class = ParentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        queryset = (
            Parent.objects
            .prefetch_related(
                "student_links__student"
            )
            .all()
        )

        search = self.request.query_params.get("search")

        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(phone__icontains=search)
                | Q(alternate_phone__icontains=search)
                | Q(email__icontains=search)
                | Q(occupation__icontains=search)
                | Q(organization__icontains=search)
                | Q(city__icontains=search)
                | Q(state__icontains=search)
                | Q(student_links__student__first_name__icontains=search)
                | Q(student_links__student__last_name__icontains=search)
                | Q(student_links__student__admission_number__icontains=search)
                | Q(student_links__student__student_id__icontains=search)
            ).distinct()

        parent_status = self.request.query_params.get("status")

        if parent_status:
            queryset = queryset.filter(
                status=parent_status
            )

        relation = self.request.query_params.get("relation")

        if relation:
            queryset = queryset.filter(
                student_links__relation=relation
            ).distinct()

        return queryset


class ParentDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = (
        Parent.objects
        .prefetch_related(
            "student_links__student"
        )
        .all()
    )

    serializer_class = ParentSerializer
    permission_classes = [IsAuthenticated]


class ParentStudentListCreateView(
    generics.ListCreateAPIView
):

    serializer_class = ParentStudentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        queryset = (
            ParentStudent.objects
            .select_related(
                "parent",
                "student",
            )
            .all()
        )

        parent_id = self.request.query_params.get(
            "parent"
        )

        student_id = self.request.query_params.get(
            "student"
        )

        if parent_id:
            queryset = queryset.filter(
                parent_id=parent_id
            )

        if student_id:
            queryset = queryset.filter(
                student_id=student_id
            )

        return queryset


class ParentStudentDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = ParentStudent.objects.all()

    serializer_class = ParentStudentSerializer
    permission_classes = [IsAuthenticated]