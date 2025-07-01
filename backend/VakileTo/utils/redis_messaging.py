import redis
import json
from django.utils.timezone import now
import pytz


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



redis_messenger = RedisTicketMessenger()
