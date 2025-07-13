from rest_framework import serializers
import re
from .models import User, LawyerProfile, ClientProfile, FieldCategory, Rating
from utils.helpers import GenderChoices
from home.serializers import ProvinceWithCountiesSerializer, CountySerializer
from iranian_cities.models import County


class UserRegisterSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ("phone_num", "first_name", "last_name", "national_code", "is_lawyer")

    def validate_phone_num(self, value):
        regex = "(0|\+98)?([ ]|-|[()]){0,2}9[1|2|3|4]([ ]|-|[()]){0,2}(?:[0-9]([ ]|-|[()]){0,2}){8}"
        if not re.match(regex, value) or len(value) != 11:
            raise serializers.ValidationError("Please enter a valid phone number")
        return value

    def validate_national_code(self, value):
        if not re.match(r'^\d{10}$', value):
            raise serializers.ValidationError("National code format is invalid.")
        return value



class FieldCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = FieldCategory
        fields = ("id", "name", "description")


class CountyReadOnlySerializer(serializers.ModelSerializer):
    province = serializers.CharField(source="province.name", read_only=True)

    class Meta:
        model = County
        fields = ["name", "province"]



class LawyerProfileSerializer(serializers.ModelSerializer):
    # Direct user fields
    email = serializers.EmailField(source="user.email", required=False)
    phone_num = serializers.CharField(source="user.phone_num", required=False)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    gender = serializers.ChoiceField(source="user.gender", choices=GenderChoices, required=False)
    birth_date = serializers.DateField(source="user.birth_date", required=False)
    national_code = serializers.CharField(source="user.national_code", required=False, read_only=True)


    # FieldCategory (many-to-many)
    fields = serializers.PrimaryKeyRelatedField(
        queryset=FieldCategory.objects.all(),
        many=True,
        required=False
    )

    county_read_only = CountyReadOnlySerializer(source="county", read_only=True)
    fields_read_only = FieldCategorySerializer(source="fields", read_only=True, many=True)

    class Meta:
        model = LawyerProfile
        fields = [
            "id", "email", "phone_num", "first_name", "last_name", "gender", "birth_date", "national_code",
            "years_of_experience", "county", "county_read_only", "average_rating",
            "picture", "verified", "license_number", "availability_note", "bio", "created_at",
            "fields", "fields_read_only"  # Include this
        ]
        read_only_fields = ["average_rating", "verified", "created_at"]

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for attr, value in user_data.items():
            setattr(instance.user, attr, value)
        instance.user.save()

        # Handle many-to-many fields manually
        fields_data = validated_data.pop("fields", None)
        if fields_data is not None:
            instance.fields.set(fields_data)

        return super().update(instance, validated_data)



class ClientProfileSerializer(serializers.ModelSerializer):
    # Flattened user fields
    email = serializers.EmailField(source="user.email", required=False)
    phone_num = serializers.CharField(source="user.phone_num", required=False, read_only=True)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    gender = serializers.ChoiceField(source="user.gender", choices=GenderChoices, required=False)
    birth_date = serializers.DateField(source="user.birth_date", required=False)
    national_code = serializers.CharField(source="user.national_code", required=False, read_only=True)
    county_read_only = CountyReadOnlySerializer(source="county", read_only=True)

    class Meta:
        model = ClientProfile
        fields = [
            "id", "email", "phone_num", "first_name", "last_name", "gender", "birth_date", "national_code",
            "county", "county_read_only", "bio", "created_at"
        ]
        read_only_fields = ["created_at",]

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for attr, value in user_data.items():
            setattr(instance.user, attr, value)
        instance.user.save()
        return super().update(instance, validated_data)





class LawyerPublicSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source="user.id")
    first_name = serializers.CharField(source="user.first_name")
    last_name = serializers.CharField(source="user.last_name")
    county = CountySerializer()
    gender = serializers.ChoiceField(source="user.gender", choices=GenderChoices, required=False)
    fields = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field='name'
    )

    class Meta:
        model = LawyerProfile
        fields = [
            "id", "user_id", "first_name", "last_name", "fields", "county",
            "license_number", "picture", "years_of_experience", "average_rating", "verified", "gender"
        ]
