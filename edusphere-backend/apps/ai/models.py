from django.db import models


class AiConversation(models.Model):
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='ai_conversations',
        null=True,
        blank=True
    )
    started_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    last_message_snippet = models.TextField(blank=True, default='')
    actions_json = models.TextField(blank=True, default='')

    class Meta:
        db_table = 'ai_conversations'
        ordering = ['-started_at']

    def __str__(self):
        user_name = self.user.name if self.user else "Anonymous"
        return f'AI Chat with {user_name} on {self.started_at}'


class AiMessage(models.Model):
    conversation = models.ForeignKey(
        AiConversation,
        on_delete=models.CASCADE,
        related_name='messages'
    )
    role = models.CharField(max_length=20, default='user')  # user, assistant, system
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ai_messages'
        ordering = ['created_at']

    def __str__(self):
        return f'{self.role}: {self.content[:40]}'
