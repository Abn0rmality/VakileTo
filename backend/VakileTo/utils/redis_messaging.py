import redis
import json
from django.utils.timezone import now
import pytz
from utils.helpers import get_until_time
from home.models import TicketAttachment
from .helpers import SingletonClass


redis_client = redis.Redis.from_url("redis://default:fVujJx250911wr08qNtq8pK9vZKDf1sz@redis-16030.c250.eu-central-1-1.ec2.redns.redis-cloud.com:16030")


class RedisTicketMessenger(metaclass=SingletonClass):
    @staticmethod
    def get_key(ticket_id):
        return f"ticket:{ticket_id}:messages"

    @staticmethod
    def get_notify_key(ticket_id):
        return f"ticket:{ticket_id}:lawyer_notified"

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
        return redis_client.llen(cls.get_key(ticket_id))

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
        return {
            "message_count": cls.count_messages(ticket.id),
            "valid_until": get_until_time(ticket),
            "status": ticket.status,
            "phase": ticket.phase,
            "attachments": attachment_list,
            "messages": messages
        }

    @classmethod
    def get_attachment_count(cls, ticket_id):
        return TicketAttachment.objects.filter(ticket_id=ticket_id).count()

    @classmethod
    def check_attachment_limit(cls, ticket_id, limit=3):
        if cls.get_attachment_count(ticket_id) >= limit:
            raise ValueError("You can only upload up to 3 attachments per ticket.")

    @classmethod
    def delete_ticket_data(cls, ticket_id):
        redis_client.delete(cls.get_key(ticket_id))
        redis_client.delete(cls.get_notify_key(ticket_id))

    @classmethod
    def is_first_lawyer_reply(cls, ticket_id, user):
        if not user.is_lawyer:
            return False
        messages = cls.get_messages(ticket_id)
        return all(not msg.get("is_the_lawyer") for msg in messages[:-1])

    @classmethod
    def has_lawyer_notified(cls, ticket_id):
        return redis_client.exists(cls.get_notify_key(ticket_id))

    @classmethod
    def mark_lawyer_notified(cls, ticket_id):
        redis_client.set(cls.get_notify_key(ticket_id), "1")  # Permanent

    @classmethod
    def has_user_sent_message(cls, ticket_id, user_id):
        messages = cls.get_messages(ticket_id)
        return any(msg["sender_id"] == user_id for msg in messages)


redis_messenger = RedisTicketMessenger()
