from rest_framework import serializers
import re
from .models import User

class UserRegisterSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ("phone_num", "first_name", "last_name", "national_code", "is_lawyer")

    def validate_phone_num(self, value):
        regex = "(0|\+98)?([ ]|-|[()]){0,2}9[1|2|3|4]([ ]|-|[()]){0,2}(?:[0-9]([ ]|-|[()]){0,2}){8}"
        if not re.match(regex, value):
            raise serializers.ValidationError("Please enter a valid phone number")
        return value

    def validate_national_code(self, value):
        if not re.match(r'^\d{10}$', value):
            raise serializers.ValidationError("National code format is invalid.")
        return value

