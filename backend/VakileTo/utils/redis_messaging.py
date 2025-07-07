import redis
import json
from django.utils.timezone import now
import pytz
from utils.helpers import get_until_time
from home.models import TicketAttachment


# --- Redis Connection (Singleton Style) ---
redis_client = redis.StrictRedis(host='localhost', port=6379, db=0, decode_responses=True)


# --- Ticket Message Manager ---
class RedisTicketMessenger:
    @staticmethod
    def get_key(ticket_id):
        return f"ticket:{ticket_id}:messages"

    @classmethod
    def add_message(cls, ticket_id, request, content):
        key = cls.get_key(ticket_id)

        # Convert timestamp to Asia/Tehran timezone
        iran_tz = pytz.timezone("Asia/Tehran")
        timestamp = now().astimezone(iran_tz).strftime("%Y-%m-%d %H:%M:%S")

        message = {
            "sender_id": request.user.id,
            "sender_full_name": f"{request.user.first_name} {request.user.last_name}",
            "is_the_lawyer": request.user.is_lawyer,
            "content": content,
            "timestamp": timestamp
        }
        redis_client.rpush(key, json.dumps(message))

    @classmethod
    def get_messages(cls, ticket_id):
        key = cls.get_key(ticket_id)
        raw_messages = redis_client.lrange(key, 0, -1)
        return [json.loads(msg) for msg in raw_messages]

    @classmethod
    def count_messages(cls, ticket_id):
        key = cls.get_key(ticket_id)
        return redis_client.llen(key)

    @classmethod
    def get_results(cls, ticket):
        messages = cls.get_messages(ticket.id)
        attachments = TicketAttachment.objects.filter(ticket=ticket)
        attachment_list = [
            {
                "file": attachment.file.url,
                "is_lawyer": attachment.sender.is_lawyer
            }
            for attachment in attachments
        ]
        results = {"message_count": redis_messenger.count_messages(ticket.id), "valid_until": get_until_time(ticket),
                   "attachments":attachment_list, "messages": messages}
        return results

    @classmethod
    def get_attachment_count(cls, ticket_id):
        return TicketAttachment.objects.filter(ticket_id=ticket_id).count()


    @classmethod
    def is_first_message_by_lawyer(cls, ticket_id, user):
        if not user.is_lawyer:
            return False
        messages = cls.get_messages(ticket_id)
        for message in messages[:-1]:
            if message.get("is_the_lawyer"):
                return False
        return True


    @classmethod
    def check_attachment_limit(cls, ticket_id, limit=3):
        count = cls.get_attachment_count(ticket_id)
        if count >= limit:
            raise ValueError("You can only upload up to 3 attachments per ticket.")

    @classmethod
    def delete_ticket_data(cls, ticket_id):
        redis_client.delete(cls.get_key(ticket_id))


redis_messenger = RedisTicketMessenger()
