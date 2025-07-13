from django.contrib.auth.models import BaseUserManager

class UserManager(BaseUserManager):

    def create_user(self, phone_num, first_name, last_name, national_code, is_lawyer, password=None):
        if not (phone_num and first_name and last_name and national_code):
            raise ValueError("This field can not be empty!")
        user = self.model(phone_num=phone_num, first_name=first_name, last_name=last_name, national_code=national_code,
                          is_lawyer=is_lawyer)
        user.set_password(password)
        user.save()
        return user

    def create_lawyer(self, phone_num, first_name, last_name, national_code, is_lawyer):
        user = self.create_user(phone_num, first_name, last_name, national_code, is_lawyer)
        user.is_lawyer = True
        user.save()
        return user

    def create_superuser(self, phone_num, first_name, last_name, national_code, password):
        user = self.create_user(phone_num, first_name, last_name, national_code, False, password=password)
        user.is_admin = True
        user.is_superuser = True
        user.save()
        return user