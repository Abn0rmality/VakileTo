from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import FileExtensionValidator
from .managers import UserManager
from utils.helpers import GenderChoices
from django.core.exceptions import ValidationError



class User(AbstractBaseUser, PermissionsMixin):
    # auth info
    email = models.EmailField(max_length=255, unique=True, null=True, blank=True)
    phone_num = models.CharField(max_length=11, unique=True)
    is_active = models.BooleanField(default=True)
    is_lawyer = models.BooleanField(default=False)
    is_admin = models.BooleanField(default=False)
    password = models.CharField(null=True, blank=True, max_length=100) # For Admins only
    objects = UserManager()

    # personal info
    national_code = models.CharField(max_length=10)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    gender = models.CharField(max_length=10, default="MALE", choices=GenderChoices)
    birth_date = models.DateField(null=True, blank=True)


    USERNAME_FIELD = "phone_num"
    REQUIRED_FIELDS = ["national_code", "first_name", "last_name"]

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def is_staff(self):
        return self.is_admin



class FieldCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name



class State(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class City(models.Model):
    name = models.CharField(max_length=100)
    state = models.ForeignKey(State, on_delete=models.CASCADE, related_name="cities")

    class Meta:
        unique_together = ("name", "state")

    def __str__(self):
        return f"{self.name}, {self.state.name}"


class BaseProfile(models.Model):
    bio = models.TextField(max_length=1000, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class LawyerProfile(BaseProfile):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="lawyer_profile")
    fields = models.ManyToManyField(FieldCategory, related_name="lawyers", null=True, blank=True)
    years_of_experience = models.PositiveIntegerField(blank=True, null=True)
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, related_name="lawyers")
    average_rating = models.FloatField(default=1)
    picture = models.ImageField(upload_to="pfps/", blank=True, null=True,
    validators=[FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png'])])
    verified = models.BooleanField(default=False)
    license_number = models.CharField(max_length=5, blank=True, null=True, unique=True)
    availability_note = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"LawyerProfile: {self.user.first_name} {self.user.last_name}"



class ClientProfile(BaseProfile):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="client_profile")
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, related_name="clients")

    def __str__(self):
        return f"ClientProfile: {self.user.first_name} {self.user.last_name}"





class Rating(models.Model):
    client = models.ForeignKey(ClientProfile, on_delete=models.CASCADE, related_name="given_ratings")
    lawyer = models.ForeignKey(LawyerProfile, on_delete=models.CASCADE, related_name="received_ratings")
    score = models.IntegerField()
    review = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        if not (1 <= self.score <= 5):
            raise ValidationError("Rating must be between 1 and 5.")

    def __str__(self):
        return f"{self.client} → {self.lawyer} ({self.score})"



