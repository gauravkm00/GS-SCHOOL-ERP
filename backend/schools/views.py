from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import SchoolProfile
from .serializers import SchoolProfileSerializer


class SchoolProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = SchoolProfile.objects.first()

        if not profile:
            return Response(
                {
                    "success": True,
                    "exists": False,
                    "message": "School profile not found.",
                    "data": None,
                },
                status=status.HTTP_200_OK,
            )

        serializer = SchoolProfileSerializer(
            profile,
            context={"request": request},
        )

        return Response(
            {
                "success": True,
                "exists": True,
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        existing_profile = SchoolProfile.objects.first()

        if existing_profile:
            return Response(
                {
                    "success": False,
                    "message": (
                        "School profile already exists. "
                        "Use PUT to update it."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = SchoolProfileSerializer(
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            profile = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "School profile created successfully.",
                    "data": SchoolProfileSerializer(
                        profile,
                        context={"request": request},
                    ).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "success": False,
                "message": "Please correct the errors.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    def put(self, request):
        profile = SchoolProfile.objects.first()

        if not profile:
            serializer = SchoolProfileSerializer(
                data=request.data,
                context={"request": request},
            )

            if serializer.is_valid():
                profile = serializer.save()

                return Response(
                    {
                        "success": True,
                        "message": (
                            "School profile created successfully."
                        ),
                        "data": SchoolProfileSerializer(
                            profile,
                            context={"request": request},
                        ).data,
                    },
                    status=status.HTTP_201_CREATED,
                )

            return Response(
                {
                    "success": False,
                    "message": "Please correct the errors.",
                    "errors": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = SchoolProfileSerializer(
            profile,
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            profile = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "School profile updated successfully.",
                    "data": SchoolProfileSerializer(
                        profile,
                        context={"request": request},
                    ).data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "success": False,
                "message": "Please correct the errors.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

