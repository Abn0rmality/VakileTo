from django.db import models
from accounts.models import User
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator
from django.utils import timezone
from utils.helpers import TicketStatusChoices, PHASE_CHOICES
from accounts.models import LawyerProfile, ClientProfile
from datetime import timedelta


class Ticket(models.Model):
    client = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, related_name="client_tickets")
    lawyer = models.ForeignKey(LawyerProfile, on_delete=models.CASCADE, related_name="lawyer_tickets")
    status = models.CharField(max_length=20, choices=TicketStatusChoices, default="pending")
    phase = models.CharField(choices=PHASE_CHOICES, default="FREE_CHAT", max_length=20)
    accepted_by_lawyer = models.BooleanField(default=False)

    paid_for_advice = models.BooleanField(default=False)
    paid_for_document = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    def save(self, *args, **kwargs):
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(days=3)

        if self.expires_at <= timezone.now():
            raise ValidationError("Ticket expiry must be in the future.")

        super().save(*args, **kwargs)

    def is_active(self):
        return self.status == "open" and timezone.now() < self.expires_at

    def __str__(self):
        return f"Ticket #{self.id}: {self.client} <-> {self.lawyer}"



class TicketAttachment(models.Model):
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name="attachments")
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    file = models.FileField(upload_to="ticket_attachments/", validators=[
            FileExtensionValidator(
                allowed_extensions=["jpg", "jpeg", "png", "pdf", "doc", "docx"]
            )])
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender} → Ticket #{self.ticket.id}"



class Project(models.Model):
    """
    Represents a completed ticket (i.e. a project) that went beyond FREE_CHAT and was closed.
    """
    client = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, related_name="projects")
    lawyer = models.ForeignKey(LawyerProfile, on_delete=models.CASCADE, related_name="projects")
    closed_phase = models.CharField(choices=PHASE_CHOICES, max_length=20)
    ticket_id = models.PositiveIntegerField()  # For reference
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Project from Ticket #{self.ticket_id} - {self.client.user.last_name} & {self.lawyer.user.last_name}"



class Rating(models.Model):
    """
    Stores a rating for a completed Project (1:1). Avoids redundancy by referencing Project only.
    """
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name="rating")
    score = models.IntegerField()
    review = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        if not (1 <= self.score <= 5):
            raise ValidationError("Rating must be between 1 and 5.")

    def __str__(self):
        return f"Rating for Project #{self.project.id} ({self.score})"




class Article(models.Model):
    author = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'is_admin': True})
    title = models.CharField(max_length=200)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title



class Notifications(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    desc = models.TextField(max_length=200)
    created = models.DateTimeField(auto_now=True)