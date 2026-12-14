"""Read-only public event projections. No account or participant data is exposed."""
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from .models import CampusEvent, OrganizationStatus
from .throttles import PublicReadThrottle


def public_events_queryset():
    return CampusEvent.objects.select_related('institution').filter(
        visibility=CampusEvent.Visibility.PUBLIC,
        institution__approval_status=OrganizationStatus.APPROVED,
    ).exclude(status=CampusEvent.Status.SUSPENDED).order_by('event_date', 'pk')


def public_event_data(event):
    return {
        'id': str(event.pk), 'title': event.title, 'description': event.description,
        'event_type': event.event_type, 'institution_name': event.institution.name,
        'city': event.institution.city, 'venue': event.venue,
        'event_date': event.event_date, 'end_date': event.end_date,
        'registration_deadline': event.registration_deadline,
        'organizer_name': event.organizer_name, 'eligibility': event.eligibility,
        'status': event.status, 'updated_at': event.updated_at,
        'sample': event.institution.contact_email.lower().endswith('@woc-demo.test'),
        'poster_url': f'/api/campus/events/{event.pk}/poster/' if event.poster_image else '',
    }


@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([PublicReadThrottle, UserRateThrottle])
def public_events(request):
    paginator = PageNumberPagination()
    paginator.page_size = 50
    page = paginator.paginate_queryset(public_events_queryset(), request)
    return paginator.get_paginated_response([public_event_data(event) for event in page])


@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([PublicReadThrottle, UserRateThrottle])
def public_event_detail(request, pk):
    return Response(public_event_data(get_object_or_404(public_events_queryset(), pk=pk)))
