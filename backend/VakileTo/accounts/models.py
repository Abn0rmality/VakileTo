from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from .managers import UserManager

class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(max_length=255, unique=True)
    phone_num = models.CharField(max_length=11, unique=True)
    full_name = models.CharField(max_length=20)
    is_active = models.BooleanField(default=True)
    is_lawyer = models.BooleanField(default=False)
    is_admin = models.BooleanField(default=False)
    objects = UserManager()

    USERNAME_FIELD = "phone_num"
    REQUIRED_FIELDS = ["email", "full_name"]

    def __str__(self):
        return self.full_name

    @property
    def is_staff(self):
        return self.is_admin