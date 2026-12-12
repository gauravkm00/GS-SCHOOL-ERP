from django.db import IntegrityError
from django.db.models import Q

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Alumni
from .serializers import AlumniSerializer


class AlumniListCreateView(generics.ListCreateAPIView):
    """
    List all alumni and create a new alumni profile.
    """

    serializer_class = AlumniSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Alumni.objects.select_related("student").all()

        # Search
        search = self.request.query_params.get("search")

        if search:
            queryset = queryset.filter(
                Q(student__first_name__icontains=search)
                | Q(student__last_name__icontains=search)
                | Q(student__admission_number__icontains=search)
                | Q(student__student_id__icontains=search)
                | Q(current_occupation__icontains=search)
                | Q(organization__icontains=search)
                | Q(designation__icontains=search)
                | Q(email__icontains=search)
                | Q(phone__icontains=search)
            )

        # Passing session filter
        passing_session = self.request.query_params.get(
            "passing_session"
        )

        if passing_session:
            queryset = queryset.filter(
                passing_session=passing_session
            )

        # Passing class filter
        passing_class = self.request.query_params.get(
            "passing_class"
        )

        if passing_class:
            queryset = queryset.filter(
                passing_class=passing_class
            )

        # Status filter
        alumni_status = self.request.query_params.get(
            "status"
        )

        if alumni_status:
            queryset = queryset.filter(
                status=alumni_status
            )

        # City filter
        city = self.request.query_params.get("city")

        if city:
            queryset = queryset.filter(
                city__icontains=city
            )

        # State filter
        state = self.request.query_params.get("state")

        if state:
            queryset = queryset.filter(
                state__icontains=state
            )

        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        try:
            self.perform_create(serializer)

        except IntegrityError:
            return Response(
                {
                    "detail": (
                        "An alumni profile already exists "
                        "for this student."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        headers = self.get_success_headers(
            serializer.data
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )

    def perform_create(self, serializer):
        serializer.save()


class AlumniDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update or delete an alumni profile.
    """

    queryset = Alumni.objects.select_related("student").all()
    serializer_class = AlumniSerializer
    permission_classes = [IsAuthenticated]

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)

        instance = self.get_object()

        serializer = self.get_serializer(
            instance,
            data=request.data,
            partial=partial,
        )

        serializer.is_valid(raise_exception=True)

        try:
            self.perform_update(serializer)

        except IntegrityError:
            return Response(
                {
                    "detail": (
                        "An alumni profile already exists "
                        "for this student."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(serializer.data)

    def perform_update(self, serializer):
        serializer.save()