from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import User, LawyerProfile, ClientProfile


@receiver(post_save, sender=User)
def create_profile(sender, instance, created, **kwargs):
    if created:
        if instance.is_lawyer:
            LawyerProfile.objects.create(user=instance)
        else:
            ClientProfile.objects.create(user=instance)
