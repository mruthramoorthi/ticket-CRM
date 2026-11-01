from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.db.models import Q
from django.core.mail import send_mail
from django.conf import settings
from .models import (
    Ticket, 
    TicketMessage, 
    TicketActivity, 
    CustomerAccount, 
    PasswordResetOTP, 
    Announcement, 
    AnnouncementComment,
    generate_otp_code
)
from .serializers import (
    TicketSerializer, 
    TicketMessageSerializer, 
    TicketActivitySerializer,
    CustomerAccountSerializer,
    CustomerAccountCreateSerializer,
    CustomerLoginSerializer,
    RequestOTPSerializer,
    VerifyOTPSerializer,
    AnnouncementSerializer,
    AnnouncementCommentSerializer
)


class CustomerAccountViewSet(viewsets.ModelViewSet):
    """
    Admin Management of Registered Customer Accounts
    """
    queryset = CustomerAccount.objects.all().prefetch_related('tickets')
    serializer_class = CustomerAccountSerializer
    authentication_classes = []
    permission_classes = [AllowAny]

    def get_serializer_class(self):
        if self.action == 'create':
            return CustomerAccountCreateSerializer
        return CustomerAccountSerializer

    @action(detail=False, methods=['post'], url_path='login')
    def login(self, request):
        serializer = CustomerLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        login_id = serializer.validated_data['login_id'].strip()
        password = serializer.validated_data['password']

        # Find customer by customer_id or email
        account = CustomerAccount.objects.filter(
            Q(customer_id__iexact=login_id) | Q(email__iexact=login_id)
        ).first()

        if not account or not account.check_password(password):
            return Response(
                {'error': 'Invalid Customer ID/Email or Password. Please verify your credentials.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not account.is_active:
            return Response(
                {'error': 'This customer account has been deactivated. Please contact support.'},
                status=status.HTTP_403_FORBIDDEN
            )

        return Response({
            'message': 'Login successful',
            'customer': CustomerAccountSerializer(account).data
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='request-otp')
    def request_otp(self, request):
        serializer = RequestOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip().lower()

        account = CustomerAccount.objects.filter(email__iexact=email).first()
        if not account:
            return Response(
                {'error': 'No customer account found with this email address.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Invalidate previous OTPs
        PasswordResetOTP.objects.filter(customer=account, is_used=False).update(is_used=True)

        otp_code = generate_otp_code()
        otp = PasswordResetOTP.objects.create(
            customer=account,
            email=email,
            otp_code=otp_code
        )

        # Send email
        subject = f"Your Password Reset OTP - OmniDesk CRM ({otp_code})"
        message = (
            f"Hello {account.customer_name},\n\n"
            f"You requested to reset your password for your OmniDesk CRM account (Company: {account.company_name}).\n\n"
            f"Your 6-Digit Verification OTP is: {otp_code}\n\n"
            f"This OTP is valid for 15 minutes. If you did not request this, please contact support.\n\n"
            f"Best regards,\nOmniDesk CRM Support Team"
        )
        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False
            )
        except Exception as e:
            # Still proceed in local dev
            print("Failed to send email:", e)

        return Response({
            'message': f"A 6-digit OTP has been sent to {email}.",
            'dev_otp': otp_code  # Provided for seamless local testing
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='verify-otp-reset')
    def verify_otp_reset(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip().lower()
        otp_code = serializer.validated_data['otp_code'].strip()
        new_password = serializer.validated_data['new_password']

        account = CustomerAccount.objects.filter(email__iexact=email).first()
        if not account:
            return Response({'error': 'Customer account not found.'}, status=status.HTTP_404_NOT_FOUND)

        otp = PasswordResetOTP.objects.filter(
            customer=account,
            otp_code=otp_code,
            is_used=False
        ).first()

        if not otp or not otp.is_valid():
            return Response(
                {'error': 'Invalid or expired OTP code. Please request a new OTP.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Mark OTP as used and update password
        otp.is_used = True
        otp.save()

        account.set_password(new_password)
        account.save()

        return Response({
            'message': 'Password has been reset successfully. You can now login with your new password.',
            'customer': CustomerAccountSerializer(account).data
        }, status=status.HTTP_200_OK)


class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all().prefetch_related('messages', 'activities')
    serializer_class = TicketSerializer
    authentication_classes = []
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Customer Data Isolation: If request is scoped to a customer, NEVER show other customer records!
        auth_customer_id = self.request.headers.get('X-Customer-Account-Id') or self.request.query_params.get('customer_account_id')
        auth_customer_email = self.request.headers.get('X-Customer-Email') or self.request.query_params.get('customer_email')
        portal_mode = self.request.query_params.get('portal_mode', '')

        # STRICT ISOLATION FOR CUSTOMER MODE:
        if portal_mode == 'customer' or auth_customer_id:
            account = None
            if auth_customer_id:
                account = CustomerAccount.objects.filter(
                    Q(pk=auth_customer_id if str(auth_customer_id).isdigit() else None) |
                    Q(customer_id__iexact=str(auth_customer_id))
                ).first()
            elif auth_customer_email:
                account = CustomerAccount.objects.filter(email__iexact=auth_customer_email.strip()).first()

            if account:
                # STRICT COMPANY SCOPING: Only tickets linked to this customer account,
                # OR matching BOTH exact company name AND customer email. Never cross-leak other companies!
                queryset = queryset.filter(
                    Q(customer_account=account) |
                    (Q(company_name__iexact=account.company_name.strip()) & Q(customer_email__iexact=account.email.strip()))
                )
            elif auth_customer_email:
                # Fallback to exact email only if no account exists yet
                queryset = queryset.filter(customer_email__iexact=auth_customer_email.strip())
            else:
                # Unauthenticated customer mode: Never show any tickets!
                queryset = queryset.none()

        # Filtering
        status_param = self.request.query_params.get('status')
        query_type = self.request.query_params.get('query_type')
        priority = self.request.query_params.get('priority')
        search = self.request.query_params.get('search')

        if status_param and status_param != 'ALL':
            queryset = queryset.filter(status=status_param)
            
        if query_type and query_type != 'ALL':
            queryset = queryset.filter(query_type=query_type)
            
        if priority and priority != 'ALL':
            queryset = queryset.filter(priority=priority)

        if search:
            queryset = queryset.filter(
                Q(ticket_number__icontains=search) |
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(customer_name__icontains=search) |
                Q(company_name__icontains=search) |
                Q(software_product__icontains=search) |
                Q(assigned_agent__icontains=search)
            )

        return queryset

    def perform_create(self, serializer):
        # Auto-link customer account if provided
        customer_account_id = self.request.data.get('customer_account') or self.request.headers.get('X-Customer-Account-Id')
        customer_account = None
        if customer_account_id:
            customer_account = CustomerAccount.objects.filter(
                Q(pk=customer_account_id if str(customer_account_id).isdigit() else None) |
                Q(customer_id__iexact=str(customer_account_id))
            ).first()

        ticket = serializer.save(customer_account=customer_account)
        if customer_account:
            # Enforce company name and software product consistency
            updated = False
            if not ticket.company_name or ticket.company_name != customer_account.company_name:
                ticket.company_name = customer_account.company_name
                updated = True
            if not ticket.software_product:
                ticket.software_product = customer_account.software_provided
                updated = True
            if updated:
                ticket.save(update_fields=['company_name', 'software_product'])


        TicketActivity.objects.create(
            ticket=ticket,
            action=f"Ticket #{ticket.ticket_number} created with query type '{ticket.get_query_type_display()}'",
            user=ticket.customer_name or "Customer Portal"
        )
        # Add initial conversation message
        TicketMessage.objects.create(
            ticket=ticket,
            sender_name=ticket.customer_name,
            sender_role='customer',
            message=ticket.description
        )

    def perform_update(self, serializer):
        prev_instance = self.get_object()
        updated_ticket = serializer.save()

        # Log activity for status change
        if prev_instance.status != updated_ticket.status:
            TicketActivity.objects.create(
                ticket=updated_ticket,
                action=f"Status updated from '{prev_instance.get_status_display()}' to '{updated_ticket.get_status_display()}'",
                user=self.request.data.get('updated_by', 'Support Staff')
            )

        # Log activity for assignment
        if prev_instance.assigned_agent != updated_ticket.assigned_agent:
            TicketActivity.objects.create(
                ticket=updated_ticket,
                action=f"Assigned agent changed to '{updated_ticket.assigned_agent}'",
                user=self.request.data.get('updated_by', 'Support Staff')
            )

        # Log activity for priority
        if prev_instance.priority != updated_ticket.priority:
            TicketActivity.objects.create(
                ticket=updated_ticket,
                action=f"Priority updated from '{prev_instance.get_priority_display()}' to '{updated_ticket.get_priority_display()}'",
                user=self.request.data.get('updated_by', 'Support Staff')
            )

        # Log activity for resolution solution
        if prev_instance.resolution_solution != updated_ticket.resolution_solution and updated_ticket.resolution_solution:
            TicketActivity.objects.create(
                ticket=updated_ticket,
                action="Solution notes updated / recorded",
                user=self.request.data.get('updated_by', 'Support Staff')
            )

    @action(detail=True, methods=['post'])
    def add_message(self, request, pk=None):
        ticket = self.get_object()
        sender_name = request.data.get('sender_name', 'Support Agent')
        sender_role = request.data.get('sender_role', 'agent')
        message_text = request.data.get('message', '').strip()
        is_internal = str(request.data.get('is_internal', 'false')).lower() in ['true', '1']
        is_solution = str(request.data.get('is_solution', 'false')).lower() in ['true', '1']

        # Handle multimedia attachment (photos, files, documents)
        attachment_file = request.FILES.get('attachment')
        attachment_name = ''
        attachment_size = 0
        attachment_type = ''

        if attachment_file:
            attachment_name = attachment_file.name
            attachment_size = attachment_file.size
            attachment_type = attachment_file.content_type

        if not message_text and not attachment_file:
            return Response({'error': 'Message text or attachment file is required.'}, status=status.HTTP_400_BAD_REQUEST)

        msg = TicketMessage.objects.create(
            ticket=ticket,
            sender_name=sender_name,
            sender_role=sender_role,
            message=message_text or f"Shared file: {attachment_name}",
            is_internal=is_internal,
            attachment=attachment_file,
            attachment_name=attachment_name,
            attachment_size=attachment_size,
            attachment_type=attachment_type
        )

        # If this is marked as a solution response, update the ticket's resolution
        if is_solution:
            ticket.resolution_solution = message_text
            ticket.status = 'RESOLVED'
            ticket.save()
            TicketActivity.objects.create(
                ticket=ticket,
                action="Marked ticket as Resolved with proposed solution",
                user=sender_name
            )
        else:
            action_desc = f"New {'internal note' if is_internal else 'reply'} added by {sender_name}"
            if attachment_file:
                action_desc += f" (attached: {attachment_name})"
            TicketActivity.objects.create(
                ticket=ticket,
                action=action_desc,
                user=sender_name
            )

        ticket = self.get_queryset().get(pk=ticket.pk)
        return Response(TicketSerializer(ticket).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        tickets = Ticket.objects.all()
        total = tickets.count()
        open_count = tickets.filter(status='OPEN').count()
        in_progress_count = tickets.filter(status='IN_PROGRESS').count()
        waiting_count = tickets.filter(status='WAITING_CUSTOMER').count()
        resolved_count = tickets.filter(status__in=['RESOLVED', 'CLOSED']).count()

        bugs = tickets.filter(query_type='BUG').count()
        change_requests = tickets.filter(query_type='CHANGE_REQUEST').count()
        new_features = tickets.filter(query_type='NEW_FEATURE').count()
        maintenance = tickets.filter(query_type='MAINTENANCE').count()
        general = tickets.filter(query_type='GENERAL_QUERY').count()

        urgent_count = tickets.filter(priority='URGENT').count()
        high_count = tickets.filter(priority='HIGH').count()

        return Response({
            'total': total,
            'open': open_count,
            'in_progress': in_progress_count,
            'waiting': waiting_count,
            'resolved': resolved_count,
            'resolution_rate': round((resolved_count / total * 100) if total > 0 else 0, 1),
            'by_type': {
                'BUG': bugs,
                'CHANGE_REQUEST': change_requests,
                'NEW_FEATURE': new_features,
                'MAINTENANCE': maintenance,
                'GENERAL_QUERY': general,
            },
            'by_priority': {
                'URGENT': urgent_count,
                'HIGH': high_count,
            }
        })


class AnnouncementViewSet(viewsets.ModelViewSet):
    """
    Global Announcements broadcasted to ALL customers.
    Admin posts notices from the Web Admin Desk (/dev).
    Customers view active notices on the Customer Portal (/).
    """
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    authentication_classes = []
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        # For detail actions (retrieve, update, partial_update, destroy, add_comment):
        # ALWAYS allow finding any announcement by ID so admin can resume or delete paused items!
        if self.detail or self.action in ['retrieve', 'update', 'partial_update', 'destroy', 'add_comment']:
            return queryset

        # For list action: admin sees all with ?all=true, customers see only active items
        show_all = (
            self.request.query_params.get('all', 'false').lower() == 'true' or
            self.request.query_params.get('portal_mode', '') == 'admin'
        )
        if not show_all:
            queryset = queryset.filter(is_active=True)
        return queryset

    @action(detail=True, methods=['post'], url_path='add-comment')
    def add_comment(self, request, pk=None):
        announcement = self.get_object()
        comment_text = request.data.get('comment', '').strip()
        if not comment_text:
            return Response({'error': 'Comment message cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

        sender_role = request.data.get('sender_role', 'customer')
        sender_name = request.data.get('sender_name', 'Customer')
        sender_email = request.data.get('sender_email', '')
        company_name = request.data.get('company_name', '')
        customer_account_id = request.data.get('customer_account')
        reply_to_customer_id = request.data.get('reply_to_customer_account')
        is_admin_reply = sender_role == 'admin'

        account = None
        if customer_account_id:
            account = CustomerAccount.objects.filter(pk=customer_account_id).first()
            if account:
                if not company_name:
                    company_name = account.company_name
                if not sender_email:
                    sender_email = account.email

        reply_account = None
        if reply_to_customer_id:
            reply_account = CustomerAccount.objects.filter(pk=reply_to_customer_id).first()

        AnnouncementComment.objects.create(
            announcement=announcement,
            customer_account=account,
            company_name=company_name,
            sender_name=sender_name,
            sender_email=sender_email,
            sender_role=sender_role,
            comment=comment_text,
            is_admin_reply=is_admin_reply,
            reply_to_customer_account=reply_account
        )

        serializer = AnnouncementSerializer(announcement, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)
