from django.db import models
from accounts.models import User
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator
from django.utils import timezone
from utils.helpers import TicketStatusChoices, ContractStatusChoices
from accounts.models import LawyerProfile, ClientProfile
from datetime import timedelta


class Ticket(models.Model):
    client = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, related_name="client_tickets")
    lawyer = models.ForeignKey(LawyerProfile, on_delete=models.CASCADE, related_name="lawyer_tickets")
    status = models.CharField(max_length=20, choices=TicketStatusChoices, default="open")

    accepted_by_lawyer = models.BooleanField(default=False)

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



class Contract(models.Model):
    # Table connections
    client = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, related_name="client_contracts")
    lawyer = models.ForeignKey(LawyerProfile, on_delete=models.CASCADE, related_name="lawyer_contracts")

    # Contract specific fields
    details = models.TextField()
    price = models.PositiveIntegerField()
    deadline = models.DateField()

    # Status
    status = models.CharField(max_length=20, choices=ContractStatusChoices, default="Pending")
    client_signed = models.BooleanField(default=False)
    lawyer_signed = models.BooleanField(default=True) # auto true because lawyer submits
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def is_active(self):
        return self.client_signed and self.lawyer_signed

    def __str__(self):
        return f"Contract #{self.id}({self.status}): {self.client} ↔ {self.lawyer}"



class Rating(models.Model):
    contract = models.OneToOneField(Contract, on_delete=models.CASCADE, related_name="rating")
    client = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'is_lawyer': False}, related_name="given_ratings")
    lawyer = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'is_lawyer': True}, related_name="received_ratings")
    score = models.IntegerField()
    review = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        if not (1 <= self.score <= 5):
            raise ValidationError("Rating must be between 1 and 5.")

    def __str__(self):
        return f"{self.client} → {self.lawyer} ({self.score})"



class Article(models.Model):
    author = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'is_admin': True})
    title = models.CharField(max_length=200)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

