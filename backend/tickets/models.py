from django.db import models
import random
import string
from datetime import timedelta
from django.utils import timezone
from django.contrib.auth.hashers import make_password, check_password


def generate_ticket_number():
    random_str = ''.join(random.choices(string.digits, k=5))
    return f"CRM-{random_str}"


def generate_customer_id():
    random_str = ''.join(random.choices(string.digits, k=5))
    return f"CUST-{random_str}"


def generate_otp_code():
    return ''.join(random.choices(string.digits, k=6))


class CustomerAccount(models.Model):
    customer_id = models.CharField(
        max_length=50,
        unique=True,
        default=generate_customer_id,
        help_text="Unique customer login identifier (e.g. CUST-10492)"
    )
    customer_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=255)
    company_name = models.CharField(max_length=200)
    software_provided = models.CharField(
        max_length=200,
        help_text="Name of software / system provided (e.g. OmniERP Suite, POS Billing, Inventory Pro)"
    )
    phone = models.CharField(max_length=50, blank=True, default='')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.customer_name} ({self.company_name}) [{self.customer_id}]"

    def set_password(self, raw_password):
        self.password_hash = make_password(raw_password)

    def check_password(self, raw_password):
        return check_password(raw_password, self.password_hash)


class PasswordResetOTP(models.Model):
    customer = models.ForeignKey(CustomerAccount, on_delete=models.CASCADE, related_name='otps')
    email = models.EmailField()
    otp_code = models.CharField(max_length=6, default=generate_otp_code)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(minutes=15)
        super().save(*args, **kwargs)

    def is_valid(self):
        return not self.is_used and timezone.now() <= self.expires_at


class Ticket(models.Model):
    QUERY_TYPE_CHOICES = [
        ('BUG', 'Bug / Defect'),
        ('CHANGE_REQUEST', 'Change Request'),
        ('NEW_FEATURE', 'New Feature Request'),
        ('MAINTENANCE', 'Support & Maintenance'),
        ('GENERAL_QUERY', 'General Inquiry'),
    ]

    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent / Critical'),
    ]

    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('IN_PROGRESS', 'In Progress'),
        ('WAITING_CUSTOMER', 'Waiting on Customer'),
        ('RESOLVED', 'Resolved'),
        ('CLOSED', 'Closed'),
    ]

    ticket_number = models.CharField(
        max_length=30,
        unique=True,
        default=generate_ticket_number,
        editable=False
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    
    query_type = models.CharField(
        max_length=30,
        choices=QUERY_TYPE_CHOICES,
        default='GENERAL_QUERY'
    )
    priority = models.CharField(
        max_length=20,
        choices=PRIORITY_CHOICES,
        default='MEDIUM'
    )
    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='OPEN'
    )

    # Optional foreign key to registered customer account
    customer_account = models.ForeignKey(
        CustomerAccount,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tickets'
    )

    # Requester / Customer info
    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    company_name = models.CharField(max_length=200, blank=True, default='')
    customer_phone = models.CharField(max_length=50, blank=True, default='')
    software_product = models.CharField(max_length=200, blank=True, default='', help_text="Software product associated with this ticket")

    # CRM Staff / Agent info
    assigned_agent = models.CharField(max_length=150, default='Unassigned', blank=True)
    resolution_solution = models.TextField(blank=True, default='')

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.ticket_number}] {self.title} ({self.get_status_display()})"

    def save(self, *args, **kwargs):
        if not self.ticket_number:
            self.ticket_number = generate_ticket_number()
        if self.status in ['RESOLVED', 'CLOSED'] and not self.resolved_at:
            self.resolved_at = timezone.now()
        elif self.status not in ['RESOLVED', 'CLOSED']:
            self.resolved_at = None
        super().save(*args, **kwargs)


class TicketMessage(models.Model):
    SENDER_ROLE_CHOICES = [
        ('customer', 'Customer'),
        ('agent', 'Support Agent / Admin'),
        ('system', 'System Notification'),
    ]

    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name='messages')
    sender_name = models.CharField(max_length=150)
    sender_role = models.CharField(max_length=20, choices=SENDER_ROLE_CHOICES, default='agent')
    message = models.TextField()
    is_internal = models.BooleanField(default=False, help_text="Internal note visible only to support staff")
    
    # Multimedia & File Attachments (photos, documents, logs, zip)
    attachment = models.FileField(upload_to='ticket_attachments/%Y/%m/', null=True, blank=True)
    attachment_name = models.CharField(max_length=255, blank=True, default='')
    attachment_size = models.IntegerField(default=0, help_text="Attachment size in bytes")
    attachment_type = models.CharField(max_length=100, blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender_name} on {self.ticket.ticket_number}"


class TicketActivity(models.Model):
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name='activities')
    action = models.CharField(max_length=255)
    user = models.CharField(max_length=150, default='System')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.action} on {self.ticket.ticket_number} by {self.user}"


class Announcement(models.Model):
    ANNOUNCEMENT_TYPES = [
        ('GENERAL', 'General Notice'),
        ('MAINTENANCE', 'System Maintenance'),
        ('RELEASE', 'New Feature Release'),
        ('URGENT', 'Urgent Alert'),
    ]

    title = models.CharField(max_length=200)
    message = models.TextField()
    announcement_type = models.CharField(max_length=30, choices=ANNOUNCEMENT_TYPES, default='GENERAL')
    is_active = models.BooleanField(default=True)
    created_by = models.CharField(max_length=100, default='OmniDesk Admin')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.get_announcement_type_display()}] {self.title}"


class AnnouncementComment(models.Model):
    """
    Comments/Inquiries from customers regarding an announcement.
    STRICT PRIVACY: Each customer's comments are strictly private between
    that customer company and the Web Admin! Never leaked to other customers.
    """
    announcement = models.ForeignKey(Announcement, on_delete=models.CASCADE, related_name='comments')
    customer_account = models.ForeignKey(
        CustomerAccount, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='announcement_comments'
    )
    company_name = models.CharField(max_length=200, blank=True, default='')
    sender_name = models.CharField(max_length=150)
    sender_email = models.EmailField(blank=True, default='')
    sender_role = models.CharField(max_length=20, default='customer') # 'customer' or 'admin'
    comment = models.TextField()
    is_admin_reply = models.BooleanField(default=False)
    reply_to_customer_account = models.ForeignKey(
        CustomerAccount, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='admin_announcement_replies'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Comment on {self.announcement.title} by {self.sender_name} ({self.company_name})"

