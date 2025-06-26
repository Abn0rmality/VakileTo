from django.contrib.auth.models import BaseUserManager

class UserManager(BaseUserManager):

    def create_user(self, phone_num, email, first_name, last_name, national_code, password):
        if not phone_num or not email or not first_name or not last_name or not national_code:
            raise ValueError("This field can not be empty!")
        user = self.model(phone_num=phone_num, email=self.normalize_email(email),
        first_name=first_name, last_name=last_name, national_code=national_code)
        user.set_password(password)
        user.save()
        return user

    def create_lawyer(self, phone_num, email, first_name, last_name, national_code, password):
        user = self.create_user(phone_num, email, first_name, last_name, national_code, password)
        user.is_lawyer = True
        user.save()
        return user

    def create_superuser(self, phone_num, email, first_name, last_name, national_code, password):
        user = self.create_user(phone_num, email, first_name, last_name, national_code, password)
        user.is_admin = True
        user.is_superuser = True
        user.save()
        return user