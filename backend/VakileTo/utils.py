import random

GenderChoices = (('MALE', 'MALE'), ('FEMALE', 'FEMALE'))
TicketStatusChoices = ( ("open", "Open"), ("closed", "Closed"), ("expired", "Expired"), ("agreement", "Agreement") )
ContractStatusChoices = ( ("pending", "Pending"), ("active", "Active"), ("completed", "Completed"), ("terminated", "Terminated") )


def setup_otp_code(request):
    random_code = random.randint(100000, 999999)
    request.session["otp"] = random_code
    return random_code