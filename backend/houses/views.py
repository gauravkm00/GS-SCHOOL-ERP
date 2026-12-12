from django.db import transaction

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import House
from .serializers import HouseSerializer


class HouseListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        houses = House.objects.all()

        serializer = HouseSerializer(
            houses,
            many=True
        )

        return Response(
            {
                "success": True,
                "count": houses.count(),
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request):
        serializer = HouseSerializer(
            data=request.data
        )

        if serializer.is_valid():
            house = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "House created successfully.",
                    "data": HouseSerializer(house).data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


class HouseDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return House.objects.get(pk=pk)
        except House.DoesNotExist:
            return None

    def get(self, request, pk):
        house = self.get_object(pk)

        if not house:
            return Response(
                {
                    "success": False,
                    "message": "House not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = HouseSerializer(house)

        return Response(
            {
                "success": True,
                "data": serializer.data,
            }
        )

    @transaction.atomic
    def put(self, request, pk):
        house = self.get_object(pk)

        if not house:
            return Response(
                {
                    "success": False,
                    "message": "House not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = HouseSerializer(
            house,
            data=request.data
        )

        if serializer.is_valid():
            house = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "House updated successfully.",
                    "data": HouseSerializer(house).data,
                }
            )

        return Response(
            {
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    @transaction.atomic
    def delete(self, request, pk):
        house = self.get_object(pk)

        if not house:
            return Response(
                {
                    "success": False,
                    "message": "House not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        house.delete()

        return Response(
            {
                "success": True,
                "message": "House deleted successfully.",
            },
            status=status.HTTP_200_OK,
        )


class HouseStatusView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def patch(self, request, pk):
        try:
            house = House.objects.get(pk=pk)
        except House.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "House not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        new_status = request.data.get("status")

        if new_status not in ["active", "inactive"]:
            return Response(
                {
                    "success": False,
                    "message": "Invalid status.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        house.status = new_status
        house.save()

        return Response(
            {
                "success": True,
                "message": "House status updated successfully.",
                "data": HouseSerializer(house).data,
            },
            status=status.HTTP_200_OK,
        )

