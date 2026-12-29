"""Remove user-facing 'sample' labels from seeded catalog and workspace records."""
import re
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db import transaction

from core.models import (
    CampusAnnouncement,
    CampusEvent,
    CampusLeadership,
    Company,
    EventRegistration,
    Institution,
    Notification,
    Opportunity,
    OpportunityApplicationLog,
    Profile,
    Program,
    TrainingBatch,
)


def _apply_replacements(value: str, pairs: list[tuple[str, str]]) -> str:
    """Apply ordered literal and regex replacements to a string field."""
    updated = value or ""
    for pattern, replacement in pairs:
        if pattern.startswith("re:"):
            updated = re.sub(pattern[3:], replacement, updated, flags=re.IGNORECASE)
        else:
            updated = updated.replace(pattern, replacement)
    return updated.strip()


def _clean_queryset(queryset, field_rules: dict[str, list[tuple[str, str]]]) -> int:
    """Update only records whose cleaned text fields changed."""
    changed = 0
    fields = list(field_rules.keys())
    for obj in queryset:
        dirty = []
        for field in fields:
            current = getattr(obj, field, "") or ""
            updated = _apply_replacements(current, field_rules[field])
            if updated != current:
                setattr(obj, field, updated)
                dirty.append(field)
        if dirty:
            obj.save(update_fields=dirty)
            changed += 1
    return changed


class Command(BaseCommand):
    help = "Sync catalog updates and strip user-facing 'sample' copy from DB records."

    def handle(self, *args, **kwargs):
        call_command("seed_catalogue", stdout=self.stdout)
        with transaction.atomic():
            total = 0
            total += _clean_queryset(
                Program.objects.exclude(module="academy"),
                {
                    "description": [
                        ("re:and a sample\\.", "and a demo."),
                    ],
                },
            )
            for prog in Program.objects.exclude(module="academy"):
                details = dict(prog.details or {})
                if str(details.get("company", "")).lower() == "sample employer":
                    details["company"] = "Partner employer"
                    prog.details = details
                    prog.save(update_fields=["details"])
                    total += 1

            total += _clean_queryset(
                Opportunity.objects.all(),
                {
                    "title": [
                        ("re:\\s*\\(sample[^)]*\\)", ""),
                    ],
                    "description": [
                        (
                            "Fictional moderation workflow example; not published.",
                            "Explore this role to review responsibilities, build practical skills and prepare your application.",
                        ),
                        (
                            "re:^Sample record:\\s*(.+?)\\s+at a fictional organization\\.\\s*Explore a realistic role preview;.*$",
                            r"\1 role overview. Review responsibilities, required skills and eligibility before applying.",
                        ),
                    ],
                    "responsibilities": [
                        ("re:a supervised sample project", "a supervised project"),
                    ],
                    "review_note": [
                        ("re:^sample publication only\\.$", "Published listing."),
                    ],
                },
            )

            total += _clean_queryset(
                CampusEvent.objects.all(),
                {
                    "description": [
                        (
                            "re:Illustrative campus activity\\.\\s*sample registrations and attendance only;\\s*no actual event\\.",
                            "Campus student activity hosted on WOC. Check schedule and organizer guidelines before registering.",
                        ),
                    ],
                    "eligibility": [
                        ("re:^sample college students$", "Open to registered college students"),
                    ],
                },
            )

            total += _clean_queryset(
                Company.objects.all(),
                {
                    "description": [
                        (
                            "re:^Sample record:\\s*Fictional company demonstrating\\s*",
                            "Partner organization focused on ",
                        ),
                        (
                            "re:\\s*No real vacancies or recruitment\\.$",
                            " Explore student roles and project opportunities.",
                        ),
                    ],
                    "review_note": [
                        (
                            "re:^Locally approved sample organization;.*$",
                            "Approved organization profile.",
                        ),
                    ],
                },
            )

            total += _clean_queryset(
                Institution.objects.all(),
                {
                    "address": [
                        ("re:^sample campus address", "Campus Road"),
                    ],
                    "description": [
                        (
                            "re:^sample DATA ONLY:\\s*uses the real college name\\s+(.+?)\\s+for an illustrative local workspace\\..*$",
                            r"\1 campus workspace on WOC for student programs, events and coordination.",
                        ),
                    ],
                    "review_note": [
                        (
                            "re:^sample workspace only;.*$",
                            "Approved campus workspace.",
                        ),
                    ],
                },
            )

            total += _clean_queryset(
                CampusAnnouncement.objects.all(),
                {
                    "title": [
                        ("re:^sample project showcase$", "Campus Project Showcase"),
                        ("re:^sample campus learning week$", "Campus Learning Week"),
                    ],
                    "content": [
                        ("re:in this sample workspace\\.", "in this campus workspace."),
                        ("re:upcoming sample workshops", "upcoming campus workshops"),
                        ("re:\\s*These records are illustrative only\\.", ""),
                    ],
                },
            )

            total += _clean_queryset(
                CampusLeadership.objects.all(),
                {
                    "responsibilities": [
                        ("re:Coordinate sample activities", "Coordinate campus activities"),
                    ],
                },
            )

            total += _clean_queryset(
                TrainingBatch.objects.all(),
                {
                    "description": [
                        (
                            "re:^Illustrative training assignment using an existing WOC course;\\s*sample roster only\\.$",
                            "Campus training batch assigned using a WOC course track.",
                        ),
                    ],
                },
            )

            total += _clean_queryset(
                EventRegistration.objects.all(),
                {
                    "achievement": [
                        ("re:^sample participation recognition$", "Participation recognition"),
                    ],
                    "notes": [
                        ("re:^Sample record:$", "Participation record"),
                    ],
                },
            )

            total += _clean_queryset(
                Notification.objects.all(),
                {
                    "message": [
                        (
                            "re:Welcome to your sample workspace\\..*$",
                            "Welcome to your WOC workspace. Your courses, campus activities and career pathways are ready.",
                        ),
                        ("re:\\s*\\(sample pending review\\)", ""),
                        ("re:^sample college workspace ready:", "College workspace ready:"),
                        ("re:^sample company approved\\.", "Company profile approved."),
                    ],
                },
            )

            total += _clean_queryset(
                OpportunityApplicationLog.objects.all(),
                {
                    "notes": [
                        (
                            "re:^sample:\\s*student-reported application example.*$",
                            "Student-submitted application log entry.",
                        ),
                    ],
                },
            )

            total += _clean_queryset(
                Profile.objects.all(),
                {
                    "bio": [
                        (
                            "re:^Fictional WOC sample profile for local preview only\\.$",
                            "WOC student member profile.",
                        ),
                    ],
                    "career_goals": [
                        ("re:\\s*sample profile\\.$", ""),
                    ],
                },
            )

        self.stdout.write(self.style.SUCCESS(f"Cleaned {total} record(s)."))
