from django.contrib import admin
from .models import Ticket, TicketMessage, TicketActivity, CustomerAccount, PasswordResetOTP, Announcement, AnnouncementComment


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ('title', 'announcement_type', 'is_active', 'created_by', 'created_at')
    list_filter = ('announcement_type', 'is_active', 'created_at')
    search_fields = ('title', 'message', 'created_by')


@admin.register(AnnouncementComment)
class AnnouncementCommentAdmin(admin.ModelAdmin):
    list_display = ('announcement', 'company_name', 'sender_name', 'sender_role', 'is_admin_reply', 'created_at')
    list_filter = ('sender_role', 'is_admin_reply', 'created_at')
    search_fields = ('comment', 'sender_name', 'company_name', 'announcement__title')


@admin.register(CustomerAccount)
class CustomerAccountAdmin(admin.ModelAdmin):
    list_display = ('customer_id', 'customer_name', 'company_name', 'software_provided', 'email', 'phone', 'is_active', 'created_at')
    list_filter = ('software_provided', 'is_active', 'created_at')
    search_fields = ('customer_id', 'customer_name', 'company_name', 'email')
    readonly_fields = ('customer_id', 'created_at', 'updated_at')


@admin.register(PasswordResetOTP)
class PasswordResetOTPAdmin(admin.ModelAdmin):
    list_display = ('email', 'customer', 'otp_code', 'is_used', 'created_at', 'expires_at')
    list_filter = ('is_used', 'created_at')
    search_fields = ('email', 'otp_code')
    readonly_fields = ('otp_code', 'created_at', 'expires_at')


class TicketMessageInline(admin.TabularInline):
    model = TicketMessage
    extra = 1
    fields = ('sender_name', 'sender_role', 'message', 'attachment', 'is_internal', 'created_at')
    readonly_fields = ('created_at',)


class TicketActivityInline(admin.TabularInline):
    model = TicketActivity
    extra = 0
    fields = ('action', 'user', 'created_at')
    readonly_fields = ('action', 'user', 'created_at')
    can_delete = False


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = (
        'ticket_number',
        'title',
        'query_type',
        'priority',
        'status',
        'customer_name',
        'company_name',
        'software_product',
        'assigned_agent',
        'created_at'
    )
    list_filter = ('status', 'query_type', 'priority', 'software_product', 'assigned_agent', 'created_at')
    search_fields = ('ticket_number', 'title', 'description', 'customer_name', 'customer_email', 'company_name')
    readonly_fields = ('ticket_number', 'created_at', 'updated_at', 'resolved_at')
    inlines = [TicketMessageInline, TicketActivityInline]
    fieldsets = (
        ('Ticket Information', {
            'fields': ('ticket_number', 'title', 'description', 'query_type', 'priority', 'status')
        }),
        ('Customer & Product', {
            'fields': ('customer_account', 'customer_name', 'customer_email', 'company_name', 'customer_phone', 'software_product')
        }),
        ('Assignment & Solution', {
            'fields': ('assigned_agent', 'resolution_solution')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'resolved_at')
        }),
    )


@admin.register(TicketMessage)
class TicketMessageAdmin(admin.ModelAdmin):
    list_display = ('ticket', 'sender_name', 'sender_role', 'is_internal', 'attachment_name', 'created_at')
    list_filter = ('sender_role', 'is_internal', 'created_at')
    search_fields = ('sender_name', 'message', 'ticket__ticket_number', 'attachment_name')


@admin.register(TicketActivity)
class TicketActivityAdmin(admin.ModelAdmin):
    list_display = ('ticket', 'action', 'user', 'created_at')
    search_fields = ('action', 'user', 'ticket__ticket_number')
