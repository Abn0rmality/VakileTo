from django.contrib import admin
from .models import FieldCategory, LawyerBasePrice, Ticket, TicketAttachment, Contract, Rating, Article


@admin.register(FieldCategory)
class FieldCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "description")
    search_fields = ("name",)



@admin.register(LawyerBasePrice)
class LawyerBasePriceAdmin(admin.ModelAdmin):
    list_display = ("lawyer", "field", "min_price")
    list_filter = ("field",)
    search_fields = ("lawyer__first_name", "lawyer__last_name", "field__name")



class TicketAttachmentInline(admin.TabularInline):
    model = TicketAttachment
    extra = 0
    readonly_fields = ("uploaded_at",)
    fields = ("sender", "file", "uploaded_at")



@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ("id", "client", "lawyer", "field", "status", "accepted_by_client", "accepted_by_lawyer", "created_at", "expires_at")
    list_filter = ("status", "accepted_by_client", "accepted_by_lawyer", "field")
    search_fields = ("client__first_name", "lawyer__first_name", "field__name")
    inlines = [TicketAttachmentInline]
    readonly_fields = ("created_at",)


@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "client", "lawyer", "status", "price", "deadline", "client_signed", "lawyer_signed", "created_at")
    list_filter = ("status", "client_signed", "lawyer_signed")
    search_fields = ("client__first_name", "lawyer__first_name", "title")
    readonly_fields = ("created_at", "updated_at")


@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = ("contract", "client", "lawyer", "score", "created_at")
    list_filter = ("score",)
    search_fields = ("client__first_name", "lawyer__first_name", "review")
    readonly_fields = ("created_at",)


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "created_at", "updated_at")
    search_fields = ("title", "body", "author__first_name")
    readonly_fields = ("created_at", "updated_at")
