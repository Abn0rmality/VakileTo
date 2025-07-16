import random
from django.utils.timezone import now



GenderChoices = (('MALE', 'MALE'), ('FEMALE', 'FEMALE'))
TicketStatusChoices = ( ("open", "Open"), ("closed", "Closed"), ("expired", "Expired"), ("pending", "Pending") )
PHASE_CHOICES = [
    ("FREE_CHAT", "Free Chat"),
    ("LEGAL_ADVICE", "Legal Advice"),
    ("DOCUMENT_REVIEW", "Document Review"),
]


def setup_otp_code(request):
    random_code = random.randint(100000, 999999)
    request.session["otp"] = random_code
    return random_code


def get_until_time(ticket):
    delta = ticket.expires_at - now()

    if delta.total_seconds() <= 0:
        return "Expired"

    days = delta.days
    hours, remainder = divmod(delta.seconds, 3600)
    minutes, _ = divmod(remainder, 60)

    parts = []
    if days > 0:
        parts.append(f"{days} day{'s' if days != 1 else ''}")
    if hours > 0:
        parts.append(f"{hours} hour{'s' if hours != 1 else ''}")
    if minutes > 0:
        parts.append(f"{minutes} minute{'s' if minutes != 1 else ''}")

    return ", ".join(parts) or "Less than a minute"



class SingletonClass(type):
    def __call__(cls, *args, **kwargs):
        if not hasattr(cls, '_instance'):
            cls._instance = super(SingletonClass, cls).__call__(*args, **kwargs)
        return cls._instance
