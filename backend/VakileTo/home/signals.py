from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from utils.redis_messaging import redis_messenger
from .models import Ticket, Notifications, Rating
from django.contrib.auth import get_user_model
from django.db.models import Avg


User = get_user_model()
_old_ticket_state = {}


def check_notif_limit(user):
    if Notifications.objects.filter(user=user).count() >= 10:
        Notifications.objects.filter(user=user).order_by('created').first().delete()



@receiver(pre_save, sender=Ticket)
def capture_old_ticket_state(sender, instance, **kwargs):
    if instance.pk:
        try:
            old_ticket = Ticket.objects.get(pk=instance.pk)
            _old_ticket_state[instance.pk] = {
                "phase": old_ticket.phase,
                "status": old_ticket.status,
            }
        except Ticket.DoesNotExist:
            pass


def notify_client_if_first_lawyer_reply(ticket, user):
    check_notif_limit(ticket.client.user)
    redis_messenger.mark_lawyer_notified(ticket.id)
    Notifications.objects.create(
        user=ticket.client.user,
        desc="The lawyer has sent their first response to your ticket."
    )


@receiver(post_save, sender=Ticket)
def notify_ticket_updates(sender, instance, created, **kwargs):
    if created:
        check_notif_limit(instance.lawyer.user)
        Notifications.objects.create(
            user=instance.lawyer.user,
            desc="A new client has opened a ticket for you."
        )
        return

    old = _old_ticket_state.pop(instance.pk, {})
    old_phase = old.get("phase")
    old_status = old.get("status")

    if old_phase and old_phase != instance.phase:
        check_notif_limit(instance.lawyer.user)
        Notifications.objects.create(
            user=instance.lawyer.user,
            desc=f"Your ticket has moved to the '{instance.get_phase_display()}' phase."
        )

    if old_status and old_status != instance.status:
        check_notif_limit(instance.client.user)
        Notifications.objects.create(
            user=instance.client.user,
            desc=f"The status of your ticket changed to '{instance.get_status_display()}'."
        )



# Automatically update lawyer's average rating when a new rating is saved
@receiver(post_save, sender=Rating)
def update_lawyer_average_rating(sender, instance, **kwargs):
    lawyer = instance.project.lawyer
    avg = Rating.objects.filter(project__lawyer=lawyer).aggregate(avg=Avg("score"))["avg"] or 0
    lawyer.average_rating = round(avg, 2)
    lawyer.save()