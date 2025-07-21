from django.contrib import admin
from .models import Ticket, TicketAttachment, Article, Notifications, Project, Rating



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




@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "created_at", "updated_at")
    search_fields = ("title", "body", "author__first_name")
    readonly_fields = ("created_at", "updated_at")



@admin.register(Notifications)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'desc', 'created')
    search_fields = ('user__phone_num', 'desc')
    list_filter = ('created',)



@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("id", "client", "lawyer", "closed_phase", "created_at")
    list_filter = ("closed_phase", "created_at")
    search_fields = ("client__user__first_name", "client__user__last_name", "lawyer__user__first_name", "lawyer__user__last_name")
    ordering = ("-created_at",)



@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = ("project", "score", "created_at")
    list_filter = ("score",)
    search_fields = ("project__client__user__first_name", "project__lawyer__user__first_name", "review")
    ordering = ("-created_at",)