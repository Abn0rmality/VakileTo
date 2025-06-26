from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import ReadOnlyPasswordHashField
from django.contrib.auth.models import Group
from django.core.exceptions import ValidationError

from .models import User, State, City, LawyerProfile, ClientProfile


class UserCreationForm(forms.ModelForm):
    password1 = forms.CharField(label="Password", widget=forms.PasswordInput())
    password2 = forms.CharField(label="Repeat password", widget=forms.PasswordInput())

    class Meta:
        model = User
        fields = ("email", "phone_num", "first_name", "last_name", "national_code", "is_admin" , "is_lawyer")

    def clean_password2(self):
        cd = self.cleaned_data
        if cd['password1'] and cd['password2'] and cd['password1'] != cd['password2']:
            raise ValidationError('passwords dont match')
        return cd['password2']

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data["password1"])
        if commit:
            user.save()

        return user


class UserChangeForm(forms.ModelForm):
    password = ReadOnlyPasswordHashField(help_text="you can change password from <a href=\"../password/\"> here </a>")

    class Meta:
        model = User
        fields = ("email", "phone_num", "first_name", "last_name", "national_code", "last_login")


class UserAdmin(BaseUserAdmin):
    form = UserChangeForm
    add_form = UserCreationForm
    search_fields = ("email", "first_name", "last_name", "national_code")
    list_display = ("email", "phone_num", "is_admin")
    list_filter = ("is_admin",)
    ordering = ("first_name",)
    readonly_fields = ("last_login",)
    fieldsets = (
        ("Main",
         {"fields": ("email", "phone_num", "first_name", "last_name", "national_code", "birth_date", "password")}),
        ("Permissions", {"fields": ("is_admin", "is_lawyer", "is_active", "last_login", "groups", "user_permissions",
                                    "is_superuser")}),
    )
    add_fieldsets = (
        (None, {"fields": ("phone_num", "email", "first_name", "last_name", "birth_date", "national_code", "password1",
                           "password2")}),
    )
    filter_horizontal = ("groups", "user_permissions")


admin.site.unregister(Group)
admin.site.register(User, UserAdmin)


@admin.register(State)
class StateAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)


@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ("name", "state")
    list_filter = ("state",)
    search_fields = ("name", "state__name")


@admin.register(LawyerProfile)
class LawyerProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "city",
        "years_of_experience",
        "average_rating",
        "verified",
        "license_number",
    )
    list_filter = ("verified", "city", "years_of_experience")
    search_fields = (
        "user__first_name",
        "user__last_name",
        "license_number",
        "city__name",
    )
    readonly_fields = ("average_rating", "created_at", "updated_at")
    fieldsets = (
        (None, {
            "fields": ("user", "city", "verified", "license_number", "years_of_experience", "average_rating", "picture")
        }),
        ("Socials & Bio", {
            "fields": ("bio", "availability_note", "linkedin_url", "instagram_url", "telegram_url")
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at")
        }),
    )


@admin.register(ClientProfile)
class ClientProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "city", "created_at")
    list_filter = ("city",)
    search_fields = ("user__first_name", "user__last_name", "city__name")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        (None, {
            "fields": ("user", "city")
        }),
        ("Socials & Bio", {
            "fields": ("bio", "linkedin_url", "instagram_url", "telegram_url")
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at")
        }),
    )
