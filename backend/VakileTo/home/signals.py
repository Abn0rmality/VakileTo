from django.db.models.signals import post_save
from django.dispatch import receiver
from utils.redis_messaging import redis_messenger
from .models import Ticket
from .models import Notifications
from django.contrib.auth import get_user_model

User = get_user_model()


def check_notif_limit(user):
    if Notifications.objects.filter(user=user).count() >= 5:
        Notifications.objects.filter(user=user).order_by('created').first().delete()



@receiver(post_save, sender=Ticket)
def notify_lawyer_on_ticket_creation(sender, instance, created, **kwargs):
    if created:
        check_notif_limit(instance.lawyer.user)
        Notifications.objects.create(
            user=instance.lawyer.user,
            desc=f"یک موکل جدید یک تیکت برای شما باز کرده است."
        )




def notify_client_if_first_lawyer_reply(ticket, user):
    if redis_messenger.is_first_message_by_lawyer(ticket.id, user):
        check_notif_limit(ticket.client.user)
        Notifications.objects.create(
            user=ticket.client.user,
            desc="وکیل پاسخ اولیه خود را به تیکت شما ارسال کرده است."
        )
