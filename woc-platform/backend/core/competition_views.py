import re

from django.views.decorators.csrf import csrf_protect
from rest_framework import serializers, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import FreedomCompetitionRegistration, HackathonRegistration


class RegistrationContactSerializer(serializers.ModelSerializer):
    contact_number = serializers.CharField(max_length=24)

    def validate_contact_number(self, value):
        number = re.sub(r'[\s()\-]', '', value)
        if not re.fullmatch(r'\+?[0-9]{7,15}', number):
            raise serializers.ValidationError('Enter a valid contact number, including the country code if needed.')
        return number


class CompetitionRegistrationSerializer(RegistrationContactSerializer):
    members_count = serializers.IntegerField(min_value=2, max_value=8)

    class Meta:
        model = FreedomCompetitionRegistration
        fields = ('college_name', 'members_count', 'category', 'contact_number', 'email')


class HackathonRegistrationSerializer(RegistrationContactSerializer):
    class Meta:
        model = HackathonRegistration
        fields = ('participant_name', 'college_name', 'theme', 'contact_number', 'email')


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def register_hackathon(request):
    serializer = HackathonRegistrationSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({'error': 'Check your name, college, theme, phone number and email address.'},
                        status=status.HTTP_400_BAD_REQUEST)
    serializer.save()
    return Response({'registered': True}, status=status.HTTP_201_CREATED)


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def register_team(request):
    serializer = CompetitionRegistrationSerializer(data=request.data)
    if not serializer.is_valid():
        messages = {
            'college_name': 'Enter a college name (up to 200 characters).',
            'members_count': 'Choose between 2 and 8 team members.',
            'category': 'Select one of the four competition categories.',
            'contact_number': 'Enter a valid contact number.',
            'email': 'Enter a valid email address.',
        }
        error = next((message for field, message in messages.items() if field in serializer.errors),
                     'Check your team details and try again.')
        return Response({'error': error}, status=status.HTTP_400_BAD_REQUEST)
    serializer.save()
    return Response({'registered': True}, status=status.HTTP_201_CREATED)
