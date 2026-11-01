from rest_framework import serializers
from django.db.models import Q
from .models import (
    Ticket, 
    TicketMessage, 
    TicketActivity, 
    CustomerAccount, 
    PasswordResetOTP, 
    Announcement,
    AnnouncementComment
)


class AnnouncementCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnnouncementComment
        fields = [
            'id',
            'announcement',
            'customer_account',
            'company_name',
            'sender_name',
            'sender_email',
            'sender_role',
            'comment',
            'is_admin_reply',
            'reply_to_customer_account',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class AnnouncementSerializer(serializers.ModelSerializer):
    announcement_type_display = serializers.CharField(source='get_announcement_type_display', read_only=True)
    comments = serializers.SerializerMethodField()
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = Announcement
        fields = [
            'id',
            'title',
            'message',
            'announcement_type',
            'announcement_type_display',
            'is_active',
            'created_by',
            'created_at',
            'updated_at',
            'comments',
            'comment_count'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_comments(self, obj):
        request = self.context.get('request')
        if not request:
            return []
        
        portal_mode = request.query_params.get('portal_mode', '')
        auth_customer_id = request.headers.get('X-Customer-Account-Id') or request.query_params.get('customer_account_id')
        auth_customer_email = request.headers.get('X-Customer-Email') or request.query_params.get('customer_email')

        # STRICT CUSTOMER PRIVACY:
        # A customer sees ONLY their own comments and replies targeted to them.
        # Zero leakage: One customer NEVER sees another customer's comments!
        if portal_mode == 'customer' or auth_customer_id or auth_customer_email:
            account = None
            if auth_customer_id:
                account = CustomerAccount.objects.filter(
                    Q(pk=auth_customer_id if str(auth_customer_id).isdigit() else None) |
                    Q(customer_id__iexact=str(auth_customer_id))
                ).first()

            if account:
                qs = obj.comments.filter(
                    Q(customer_account=account) |
                    Q(reply_to_customer_account=account) |
                    (Q(company_name__iexact=account.company_name.strip()) & Q(sender_email__iexact=account.email.strip()))
                )
            elif auth_customer_email:
                qs = obj.comments.filter(sender_email__iexact=auth_customer_email.strip())
            else:
                qs = obj.comments.none()

            return AnnouncementCommentSerializer(qs, many=True).data

        # Web Admin Portal (/dev): sees all customer comments with their company names!
        return AnnouncementCommentSerializer(obj.comments.all(), many=True).data

    def get_comment_count(self, obj):
        comments = self.get_comments(obj)
        return len(comments)


class CustomerAccountSerializer(serializers.ModelSerializer):
    ticket_count = serializers.IntegerField(source='tickets.count', read_only=True)
    open_ticket_count = serializers.SerializerMethodField()

    class Meta:
        model = CustomerAccount
        fields = [
            'id',
            'customer_id',
            'customer_name',
            'email',
            'company_name',
            'software_provided',
            'phone',
            'is_active',
            'created_at',
            'ticket_count',
            'open_ticket_count'
        ]
        read_only_fields = ['id', 'created_at']

    def get_open_ticket_count(self, obj):
        return obj.tickets.filter(status__in=['OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER']).count()


class CustomerAccountCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, min_length=6)

    class Meta:
        model = CustomerAccount
        fields = [
            'id',
            'customer_id',
            'customer_name',
            'email',
            'password',
            'company_name',
            'software_provided',
            'phone',
            'is_active',
        ]
        read_only_fields = ['id']

    def create(self, validated_data):
        raw_password = validated_data.pop('password')
        account = CustomerAccount(**validated_data)
        account.set_password(raw_password)
        account.save()
        return account


class CustomerLoginSerializer(serializers.Serializer):
    login_id = serializers.CharField(required=True, help_text="Customer ID or registered email")
    password = serializers.CharField(required=True, write_only=True)


class RequestOTPSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)


class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    otp_code = serializers.CharField(required=True, min_length=6, max_length=6)
    new_password = serializers.CharField(required=True, min_length=6)


class TicketMessageSerializer(serializers.ModelSerializer):
    attachment_url = serializers.SerializerMethodField()

    class Meta:
        model = TicketMessage
        fields = [
            'id',
            'ticket',
            'sender_name',
            'sender_role',
            'message',
            'is_internal',
            'attachment',
            'attachment_url',
            'attachment_name',
            'attachment_size',
            'attachment_type',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'attachment_url']

    def get_attachment_url(self, obj):
        if obj.attachment:
            return obj.attachment.url
        return None


class TicketActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = TicketActivity
        fields = ['id', 'ticket', 'action', 'user', 'created_at']
        read_only_fields = ['id', 'created_at']


class TicketSerializer(serializers.ModelSerializer):
    query_type_display = serializers.CharField(source='get_query_type_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    messages = TicketMessageSerializer(many=True, read_only=True)
    activities = TicketActivitySerializer(many=True, read_only=True)
    message_count = serializers.IntegerField(source='messages.count', read_only=True)
    customer_account_detail = CustomerAccountSerializer(source='customer_account', read_only=True)

    class Meta:
        model = Ticket
        fields = [
            'id',
            'ticket_number',
            'title',
            'description',
            'query_type',
            'query_type_display',
            'priority',
            'priority_display',
            'status',
            'status_display',
            'customer_account',
            'customer_account_detail',
            'customer_name',
            'customer_email',
            'company_name',
            'customer_phone',
            'software_product',
            'assigned_agent',
            'resolution_solution',
            'created_at',
            'updated_at',
            'resolved_at',
            'messages',
            'activities',
            'message_count'
        ]
        read_only_fields = ['id', 'ticket_number', 'created_at', 'updated_at', 'resolved_at']
