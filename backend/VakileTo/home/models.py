from django.db import models
from accounts.models import User
from django.core.exceptions import ValidationError
from django.utils import timezone
from utils import TicketStatusChoices, ContractStatusChoices


class FieldCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name


class LawyerBasePrice(models.Model):
    lawyer = models.ForeignKey(User, on_delete=models.CASCADE, limit_choices_to={'is_lawyer': True})
    field = models.ForeignKey(FieldCategory, on_delete=models.CASCADE)
    min_price = models.PositiveIntegerField()

    class Meta:
        unique_together = ("lawyer", "field")

    def __str__(self):
        return f"{self.lawyer} - {self.field.name} - {self.min_price}"



class Ticket(models.Model):
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name="client_tickets", limit_choices_to={'is_lawyer': False})
    lawyer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="lawyer_tickets", limit_choices_to={'is_lawyer': True})
    field = models.ForeignKey(FieldCategory, on_delete=models.SET_NULL, null=True)
    status = models.CharField(max_length=20, choices=TicketStatusChoices, default="open")

    accepted_by_client = models.BooleanField(default=False)
    accepted_by_lawyer = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    def save(self, *args, **kwargs):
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
    file = models.FileField(upload_to="ticket_attachments/")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender} → Ticket #{self.ticket.id}"



class Contract(models.Model):
    # Table connections
    ticket = models.OneToOneField(Ticket, on_delete=models.CASCADE, related_name="contract")
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name="client_contracts", limit_choices_to={'is_lawyer': False})
    lawyer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="lawyer_contracts", limit_choices_to={'is_lawyer': True})

    # Contract specific fields
    title = models.CharField(max_length=200)
    description = models.TextField()
    price = models.PositiveIntegerField()
    deadline = models.DateField()
    contract_file = models.FileField(upload_to="contracts/", null=True, blank=True)

    # Status
    status = models.CharField(max_length=20, choices=ContractStatusChoices, default="Pending")
    client_signed = models.BooleanField(default=True)  # auto true because client submits
    lawyer_signed = models.BooleanField(default=False)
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

