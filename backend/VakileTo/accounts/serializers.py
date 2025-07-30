from rest_framework import serializers
import re
from .models import User, LawyerProfile, ClientProfile, FieldCategory
from home.models import Project, Rating
from utils.helpers import GenderChoices
from home.serializers import ProvinceWithCountiesSerializer, CountySerializer
from iranian_cities.models import County


### --- AUTHENTICATION SERIALIZERS --- ###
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




### --- MINI SERIALIZERS --- ###
class FieldCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = FieldCategory
        fields = ("id", "name", "description")



class ProjectMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "closed_phase", "created_at"]


class RatingMiniSerializer(serializers.ModelSerializer):
    score = serializers.IntegerField()
    review = serializers.CharField()

    class Meta:
        model = Rating
        fields = ["score", "review", "created_at"]



class CountyReadOnlySerializer(serializers.ModelSerializer):
    province = serializers.CharField(source="province.name", read_only=True)

    class Meta:
        model = County
        fields = ["name", "province"]




### --- ABSTRACT SERIALIZERS --- ###
class BaseProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", required=False)
    phone_num = serializers.CharField(source="user.phone_num", required=False)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    gender = serializers.ChoiceField(source="user.gender", choices=GenderChoices, required=False)
    birth_date = serializers.DateField(source="user.birth_date", required=False)
    is_lawyer = serializers.BooleanField(source="user.is_lawyer", required=False)
    national_code = serializers.CharField(source="user.national_code", required=False, read_only=True)
    county_read_only = CountyReadOnlySerializer(source="county", read_only=True)


    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for attr, value in user_data.items():
            setattr(instance.user, attr, value)
        instance.user.save()
        return super().update(instance, validated_data)



class BaseLawyerSerializer(BaseProfileSerializer):
    projects = serializers.SerializerMethodField()
    ratings = serializers.SerializerMethodField()
    projects_quantity = serializers.SerializerMethodField()
    ratings_quantity = serializers.SerializerMethodField()
    fields = serializers.PrimaryKeyRelatedField(queryset=FieldCategory.objects.all(), many=True, required=False)
    fields_read_only = FieldCategorySerializer(source="fields", read_only=True, many=True)

    def get_projects(self, obj):
        projects = Project.objects.filter(lawyer=obj)
        return ProjectMiniSerializer(projects, many=True).data

    def get_ratings(self, obj):
        ratings = Rating.objects.filter(project__lawyer=obj)
        return RatingMiniSerializer(ratings, many=True).data

    def get_projects_quantity(self, obj):
        return Project.objects.filter(lawyer=obj).count()

    def get_ratings_quantity(self, obj):
        return Rating.objects.filter(project__lawyer=obj).count()

    def update(self, instance, validated_data):
        # Handle many-to-many fields manually
        fields_data = validated_data.pop("fields", None)
        if fields_data is not None:
            instance.fields.set(fields_data)
        return super().update(instance, validated_data)



### --- MAIN PROFILE SERIALIZERS --- ###
class LawyerProfileSerializer(BaseLawyerSerializer):

    class Meta:
        model = LawyerProfile
        fields = [
            "id", "email", "is_lawyer", "phone_num", "first_name", "last_name", "gender", "birth_date", "national_code",
            "years_of_experience", "county", "county_read_only", "average_rating",
            "picture", "verified", "license_number", "availability_note", "bio", "created_at",
            "fields", "fields_read_only", "projects_quantity", "ratings_quantity", "projects", "ratings"
        ]
        read_only_fields = ["average_rating", "verified", "created_at", "projects", "ratings"]



class ClientProfileSerializer(BaseProfileSerializer):
    class Meta:
        model = ClientProfile
        fields = [
            "id", "email", "is_lawyer",  "phone_num", "first_name", "last_name", "gender", "birth_date", "national_code",
            "county", "county_read_only", "bio", "created_at"
        ]
        read_only_fields = ["created_at",]



class LawyerPublicSerializer(BaseLawyerSerializer):
    user_id = serializers.IntegerField(source="user.id")

    class Meta:
        model = LawyerProfile
        fields = [
            "id", "user_id", "first_name", "last_name", "fields_read_only", "county_read_only", "projects_quantity",
            "ratings_quantity", "license_number",  "picture", "years_of_experience", "average_rating", "verified", "gender"
        ]





class LawyerDetailedSerializer(BaseLawyerSerializer):

    class Meta:
        model = LawyerProfile
        fields = [
            "id", "user_id", "first_name", "last_name", "fields_read_only", "county_read_only", "projects_quantity",
            "ratings_quantity", "license_number", "picture", "years_of_experience", "average_rating", "verified", "gender",
            "projects", "ratings"
        ]


