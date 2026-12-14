from django.contrib import admin
from .models import AiConversation, AiMessage

admin.site.register(AiConversation)
admin.site.register(AiMessage)
