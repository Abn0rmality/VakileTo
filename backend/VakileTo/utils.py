import random
import json
from datetime import timezone

GenderChoices = (('MALE', 'MALE'), ('FEMALE', 'FEMALE'))
TicketStatusChoices = ( ("open", "Open"), ("closed", "Closed"), ("expired", "Expired"), ("agreement", "Agreement") )
ContractStatusChoices = ( ("pending", "Pending"), ("active", "Active"), ("completed", "Completed"), ("terminated", "Terminated") )


def setup_otp_code(request):
    random_code = random.randint(100000, 999999)
    request.session["otp"] = random_code
    return random_code



class TicketMessageManager:
    def __init__(self, redis_client):
        self.redis = redis_client

    def _key(self, ticket_id):
        return f"ticket:{ticket_id}:messages"

    def add_message(self, ticket_id, sender_id, content):
        message_data = {
            "sender_id": sender_id,
            "content": content,
            "timestamp": timezone.now().isoformat()
        }
        self.redis.rpush(self._key(ticket_id), json.dumps(message_data))

    def get_messages(self, ticket_id, start=0, end=-1):
        messages = self.redis.lrange(self._key(ticket_id), start, end)
        return [json.loads(m) for m in messages]

    def delete_messages(self, ticket_id):
        self.redis.delete(self._key(ticket_id))

    def count_messages(self, ticket_id):
        return self.redis.llen(self._key(ticket_id))
