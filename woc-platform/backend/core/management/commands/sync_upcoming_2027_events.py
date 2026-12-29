"""Move past 2026 campus events to upcoming 2027 dates matching the frontend calendar."""
from datetime import datetime, timedelta, timezone
from django.core.management.base import BaseCommand
from django.db import transaction

from core.models import CampusEvent

FEATURED_2027_SCHEDULE = {
    "8eff14e2-91b0-4ea9-baac-c1ffcc8f1cb6": (
        datetime(2027, 1, 16, 9, 30, tzinfo=timezone.utc),
        timedelta(hours=3),
    ),
    "cc0ffb46-fa9b-4e71-8bcd-947ab4fe06c8": (
        datetime(2027, 1, 23, 3, 30, tzinfo=timezone.utc),
        timedelta(hours=24),
    ),
    "90c95e2c-8943-4e34-a19b-64f447213edc": (
        datetime(2027, 1, 30, 0, 30, tzinfo=timezone.utc),
        timedelta(hours=4),
    ),
    "a79f02dc-2485-45e3-b866-46c30f2e3001": (
        datetime(2027, 2, 6, 4, 30, tzinfo=timezone.utc),
        timedelta(hours=4),
    ),
    "c3434262-8cb6-4063-a508-b40b41f9fc6e": (
        datetime(2027, 2, 13, 4, 30, tzinfo=timezone.utc),
        timedelta(hours=4),
    ),
    "3b973dbb-a5df-4d47-b9d7-cb5da795df32": (
        datetime(2027, 2, 20, 4, 30, tzinfo=timezone.utc),
        timedelta(hours=4),
    ),
    "f948170e-f4d0-4f23-a32d-acf2c1aa5c2e": (
        datetime(2027, 2, 27, 4, 30, tzinfo=timezone.utc),
        timedelta(hours=4),
    ),
    "f8d1a0f1-01ac-4c4e-9403-7319658e3b71": (
        datetime(2027, 3, 6, 4, 30, tzinfo=timezone.utc),
        timedelta(hours=4),
    ),
    "1689fa09-e812-44da-aa3b-267db05e6f5f": (
        datetime(2027, 3, 13, 4, 30, tzinfo=timezone.utc),
        timedelta(hours=5),
    ),
    "982946b7-cb5a-435f-acfb-c48dc027c940": (
        datetime(2027, 3, 20, 4, 30, tzinfo=timezone.utc),
        timedelta(hours=6),
    ),
}

SERIES_2027_DATES = {
    "Annual Cultural Showcase": datetime(2027, 3, 27, 6, 0, tzinfo=timezone.utc),
    "Campus Design Challenge": datetime(2027, 4, 3, 6, 0, tzinfo=timezone.utc),
    "Sports & Teamwork Day": datetime(2027, 4, 10, 6, 0, tzinfo=timezone.utc),
}


def _apply_2027_window(event: CampusEvent, start_at: datetime, duration: timedelta) -> bool:
    """Update event start, end, registration deadline and upcoming status when changed."""
    end_at = start_at + duration
    reg_at = start_at - timedelta(days=1)
    dirty = []
    if event.event_date != start_at:
        event.event_date = start_at
        dirty.append("event_date")
    if event.end_date != end_at:
        event.end_date = end_at
        dirty.append("end_date")
    if event.registration_deadline != reg_at:
        event.registration_deadline = reg_at
        dirty.append("registration_deadline")
    if event.status in (CampusEvent.Status.COMPLETED, CampusEvent.Status.ONGOING):
        event.status = CampusEvent.Status.UPCOMING
        dirty.append("status")
    if dirty:
        event.save(update_fields=dirty)
        return True
    return False


class Command(BaseCommand):
    help = "Update past 2026 CampusEvent dates to upcoming 2027 dates."

    def handle(self, *args, **kwargs):
        updated = 0
        with transaction.atomic():
            for event in CampusEvent.objects.all():
                key = str(event.id)
                if key in FEATURED_2027_SCHEDULE:
                    start_at, duration = FEATURED_2027_SCHEDULE[key]
                    if _apply_2027_window(event, start_at, duration):
                        updated += 1
                    continue

                if event.title in SERIES_2027_DATES:
                    duration = (
                        event.end_date - event.event_date
                        if event.end_date and event.end_date > event.event_date
                        else timedelta(hours=4)
                    )
                    if _apply_2027_window(event, SERIES_2027_DATES[event.title], duration):
                        updated += 1
                    continue

                if event.event_date and event.event_date.year < 2027:
                    duration = (
                        event.end_date - event.event_date
                        if event.end_date and event.end_date > event.event_date
                        else timedelta(hours=4)
                    )
                    shifted_start = event.event_date.replace(year=2027)
                    if _apply_2027_window(event, shifted_start, duration):
                        updated += 1

        self.stdout.write(self.style.SUCCESS(f"Updated {updated} event(s) to upcoming 2027 dates."))
