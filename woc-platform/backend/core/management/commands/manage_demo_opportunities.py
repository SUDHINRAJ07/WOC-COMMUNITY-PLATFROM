"""Inspect, close, or reopen @woc-demo.test preview opportunities cleanly."""
from django.core.management.base import BaseCommand
from django.db import transaction

from core.models import Company, Opportunity, OpportunityStatus

DEMO_DOMAIN_SUFFIX = "@woc-demo.test"


class Command(BaseCommand):
    help = "Check status of real vs demo opportunities or toggle @woc-demo.test public listings."

    def add_arguments(self, parser):
        group = parser.add_mutually_exclusive_group()
        group.add_argument(
            "--status",
            action="store_true",
            help="Show counts of real vs @woc-demo.test companies and opportunities (default).",
        )
        group.add_argument(
            "--close-demo",
            action="store_true",
            help="Close all approved @woc-demo.test opportunities so only real employers appear publicly.",
        )
        group.add_argument(
            "--reopen-demo",
            action="store_true",
            help="Re-approve @woc-demo.test opportunities that were closed via --close-demo.",
        )

    def handle(self, *args, **options):
        demo_opps = Opportunity.objects.filter(company__contact_email__iendswith=DEMO_DOMAIN_SUFFIX)
        real_opps = Opportunity.objects.exclude(company__contact_email__iendswith=DEMO_DOMAIN_SUFFIX)
        real_companies = Company.objects.exclude(contact_email__iendswith=DEMO_DOMAIN_SUFFIX)
        demo_companies = Company.objects.filter(contact_email__iendswith=DEMO_DOMAIN_SUFFIX)

        if options.get("close_demo"):
            with transaction.atomic():
                targets = list(demo_opps.filter(status=OpportunityStatus.APPROVED).select_for_update())
                for opp in targets:
                    opp.previous_status = OpportunityStatus.APPROVED
                    opp.status = OpportunityStatus.CLOSED
                    opp.save(update_fields=["previous_status", "status"])
            self.stdout.write(self.style.SUCCESS(f"Closed {len(targets)} demo opportunity listing(s)."))
        elif options.get("reopen_demo"):
            with transaction.atomic():
                targets = list(
                    demo_opps.filter(
                        status=OpportunityStatus.CLOSED,
                        previous_status=OpportunityStatus.APPROVED,
                    ).select_for_update()
                )
                for opp in targets:
                    opp.status = OpportunityStatus.APPROVED
                    opp.previous_status = OpportunityStatus.CLOSED
                    opp.save(update_fields=["status", "previous_status"])
            self.stdout.write(self.style.SUCCESS(f"Reopened {len(targets)} demo opportunity listing(s)."))

        self.stdout.write(
            f"Real employers: {real_companies.count()} "
            f"(approved opps: {real_opps.filter(status=OpportunityStatus.APPROVED).count()}, "
            f"total: {real_opps.count()})"
        )
        self.stdout.write(
            f"Demo employers: {demo_companies.count()} "
            f"(approved opps: {demo_opps.filter(status=OpportunityStatus.APPROVED).count()}, "
            f"total: {demo_opps.count()})"
        )
