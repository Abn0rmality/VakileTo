from django.contrib import admin
from .models import Ticket, TicketAttachment, Contract, Rating, Article



class TicketAttachmentInline(admin.TabularInline):
    model = TicketAttachment
    extra = 0
    readonly_fields = ("uploaded_at",)
    fields = ("sender", "file", "uploaded_at")



@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ("id", "client", "lawyer", "status", "accepted_by_lawyer", "created_at", "expires_at")
    list_filter = ("status", "accepted_by_lawyer")
    search_fields = ("client__first_name", "lawyer__first_name", "field__name")
    inlines = [TicketAttachmentInline]
    readonly_fields = ("created_at",)


@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ("id", "details", "client", "lawyer", "status", "price", "deadline", "client_signed", "lawyer_signed", "created_at")
    list_filter = ("status", "client_signed", "lawyer_signed")
    search_fields = ("client__first_name", "lawyer__first_name")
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
