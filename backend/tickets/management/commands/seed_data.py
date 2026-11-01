import os
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from tickets.models import Ticket, TicketMessage, TicketActivity


class Command(BaseCommand):
    help = 'Seeds initial sample CRM tickets, responses, and admin superuser'

    def handle(self, *args, **options):
        # Create superuser if not exists
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser('admin', 'admin@crm-support.local', 'admin123')
            self.stdout.write(self.style.SUCCESS("Created admin user (admin / admin123)"))

        if Ticket.objects.count() > 0:
            self.stdout.write(self.style.WARNING("Tickets already exist. Skipping seed."))
            return

        sample_tickets = [
            {
                'ticket_number': 'CRM-10024',
                'title': 'Invoice PDF generation failing with 500 error on checkout',
                'description': 'Our accounts department cannot download the invoice PDF for transaction ID #TX-9842. It throws an internal server error 500 every time.',
                'query_type': 'BUG',
                'priority': 'URGENT',
                'status': 'IN_PROGRESS',
                'customer_name': 'Sarah Jenkins',
                'customer_email': 's.jenkins@apexcorp.com',
                'company_name': 'Apex Global Logistics',
                'customer_phone': '+1 (555) 234-8901',
                'assigned_agent': 'Alex Morgan (Senior Engineer)',
                'resolution_solution': 'Identified memory leak in headless Chromium PDF renderer. Patch v2.4.1 scheduled for deployment.',
                'messages': [
                    ('Sarah Jenkins', 'customer', 'Our accounts department cannot download the invoice PDF for transaction ID #TX-9842. It throws an internal server error 500 every time.', False),
                    ('Alex Morgan', 'agent', 'Hello Sarah, thank you for reaching out. We have reproduced the issue on our staging server. We are currently testing a memory patch.', False),
                    ('Alex Morgan', 'agent', 'Internal note: Chromium process crashed with exit code 137 (OOM). Increased container swap limit.', True),
                ]
            },
            {
                'ticket_number': 'CRM-10031',
                'title': 'Add multi-currency conversion support (EUR & GBP) to quote calculator',
                'description': 'We are expanding operations into the UK and EU. We request the ability for our sales team to generate client quotes in EUR and GBP with live FX rate feeds.',
                'query_type': 'NEW_FEATURE',
                'priority': 'HIGH',
                'status': 'OPEN',
                'customer_name': 'David Chen',
                'customer_email': 'd.chen@novatech.io',
                'company_name': 'NovaTech Solutions',
                'customer_phone': '+44 20 7946 0912',
                'assigned_agent': 'Elena Rostova (Product Manager)',
                'resolution_solution': '',
                'messages': [
                    ('David Chen', 'customer', 'We are expanding operations into the UK and EU. We request the ability for our sales team to generate client quotes in EUR and GBP with live FX rate feeds.', False),
                    ('Elena Rostova', 'agent', 'Hi David! This sounds like a great enhancement. We have added it to our Q4 product roadmap. I will keep you posted on the prototype review date.', False)
                ]
            },
            {
                'ticket_number': 'CRM-10045',
                'title': 'Scheduled database indexing and storage vacuum maintenance',
                'description': 'Routine quarterly database maintenance required for reporting warehouse: table vacuuming, rebuilding b-tree indexes, and cleaning unreferenced blobs.',
                'query_type': 'MAINTENANCE',
                'priority': 'MEDIUM',
                'status': 'RESOLVED',
                'customer_name': 'Marcus Vance',
                'customer_email': 'm.vance@solarenergy.net',
                'company_name': 'Solaria Energy Systems',
                'customer_phone': '+1 (555) 871-3329',
                'assigned_agent': 'David Kim (DevOps Lead)',
                'resolution_solution': 'Maintenance executed successfully during maintenance window (02:00 - 03:30 UTC). Query execution times improved by 34%.',
                'messages': [
                    ('Marcus Vance', 'customer', 'Routine quarterly database maintenance required for reporting warehouse: table vacuuming, rebuilding b-tree indexes, and cleaning unreferenced blobs.', False),
                    ('David Kim', 'agent', 'Maintenance window scheduled for Saturday 02:00 UTC.', False),
                    ('David Kim', 'agent', 'Maintenance completed. Reindexed 42 tables and reclaimed 18GB of storage space.', False)
                ]
            },
            {
                'ticket_number': 'CRM-10052',
                'title': 'Change request: Update company tax ID and billing address on master account',
                'description': 'Our legal entity has restructured. Please update our billing VAT/Tax ID to US-EIN-98-341901 and change our registered address to 450 Market St, San Francisco, CA.',
                'query_type': 'CHANGE_REQUEST',
                'priority': 'MEDIUM',
                'status': 'WAITING_CUSTOMER',
                'customer_name': 'Claire Beauchamp',
                'customer_email': 'c.beauchamp@stratahealth.org',
                'company_name': 'Strata Health Corp',
                'customer_phone': '+1 (555) 412-9903',
                'assigned_agent': 'Support Desk Tier 1',
                'resolution_solution': '',
                'messages': [
                    ('Claire Beauchamp', 'customer', 'Our legal entity has restructured. Please update our billing VAT/Tax ID to US-EIN-98-341901 and change our registered address to 450 Market St, San Francisco, CA.', False),
                    ('Support Desk Tier 1', 'agent', 'Hello Claire, we received your request. Could you please provide the signed Certificate of Amendment or Form W-9 so our finance department can verify the tax ID change?', False)
                ]
            },
            {
                'ticket_number': 'CRM-10068',
                'title': 'SSO Integration guidance with Okta SAML 2.0',
                'description': 'We need technical documentation and ACS endpoints to set up Single Sign-On (SSO) with our enterprise Okta tenant.',
                'query_type': 'GENERAL_QUERY',
                'priority': 'LOW',
                'status': 'RESOLVED',
                'customer_name': 'Liam O Connor',
                'customer_email': 'liam@fintechcore.ie',
                'company_name': 'FinTech Core Ireland',
                'customer_phone': '+353 1 496 0192',
                'assigned_agent': 'Alex Morgan (Senior Engineer)',
                'resolution_solution': 'Provided the Okta SAML 2.0 configuration guide and metadata XML link. Confirmed test user authentication successful.',
                'messages': [
                    ('Liam O Connor', 'customer', 'We need technical documentation and ACS endpoints to set up Single Sign-On (SSO) with our enterprise Okta tenant.', False),
                    ('Alex Morgan', 'agent', 'Hi Liam, I have sent our Okta integration XML metadata and walkthrough guide to your email.', False)
                ]
            }
        ]

        for item in sample_tickets:
            messages = item.pop('messages')
            ticket = Ticket.objects.create(**item)
            TicketActivity.objects.create(
                ticket=ticket,
                action=f"Ticket #{ticket.ticket_number} created",
                user=ticket.customer_name
            )
            for sender_name, sender_role, msg_text, is_internal in messages:
                TicketMessage.objects.create(
                    ticket=ticket,
                    sender_name=sender_name,
                    sender_role=sender_role,
                    message=msg_text,
                    is_internal=is_internal
                )
                TicketActivity.objects.create(
                    ticket=ticket,
                    action=f"{'Internal note' if is_internal else 'Reply'} by {sender_name}",
                    user=sender_name
                )

        self.stdout.write(self.style.SUCCESS(f"Successfully seeded {len(sample_tickets)} sample tickets!"))
