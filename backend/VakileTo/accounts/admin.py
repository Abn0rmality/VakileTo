from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group
from .models import User, State, City, LawyerProfile, ClientProfile, FieldCategory, Rating


class UserCreationForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ("email", "phone_num", "first_name", "last_name", "national_code", "is_admin" , "is_lawyer")


    # def save(self, commit=True):
    #     user = super().save(commit=False)
    #     user.set_password(self.cleaned_data["password1"])
    #     if commit:
    #         user.save()
    #
    #     return user


class UserChangeForm(forms.ModelForm):

    class Meta:
        model = User
        fields = ("email", "phone_num", "first_name", "last_name", "national_code", "last_login")


class UserAdmin(BaseUserAdmin):
    form = UserChangeForm
    add_form = UserCreationForm
    search_fields = ("email", "first_name", "last_name", "national_code")
    list_display = ("last_name", "phone_num", "is_admin", "is_lawyer")
    list_filter = ("is_admin",)
    ordering = ("first_name",)
    readonly_fields = ("last_login",)
    fieldsets = (
        ("Main",
         {"fields": ("email", "phone_num", "first_name", "last_name", "national_code", "birth_date")}),
        ("Permissions", {"fields": ("is_admin", "is_lawyer", "is_active", "last_login", "groups", "user_permissions",
                                    "is_superuser")}),
    )
    add_fieldsets = (
        (None, {"fields": ("phone_num", "email", "first_name", "last_name", "birth_date", "national_code")}),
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

    filter_horizontal = ("fields",)  # <-- Enables multiple selection UI

    fieldsets = (
        (None, {
            "fields": (
                "user",
                "city",
                "fields",  # <-- Added here
                "verified",
                "license_number",
                "years_of_experience",
                "average_rating",
                "bio",
                "picture"
            )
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
            "fields": ("user", "city", "bio")
        }),

        ("Timestamps", {
            "fields": ("created_at", "updated_at")
        }),
    )


@admin.register(FieldCategory)
class FieldCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "description")
    search_fields = ("name",)



@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = ("client", "lawyer", "score", "created_at")
    list_filter = ("score",)
    search_fields = ("client__first_name", "lawyer__first_name", "review")
    readonly_fields = ("created_at",)


