import json
from channels.generic.websocket import AsyncWebsocketConsumer
from asgiref.sync import sync_to_async


class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get('user')
        if self.user and self.user.is_authenticated:
            self.group_name = f'notifications_{self.user.role}_{self.user.id}'
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            await self.accept()
        else:
            # Allow connection with query param or anonymous
            self.group_name = 'notifications_broadcast'
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            # Echo or process incoming
            await self.send(text_data=json.dumps({'received': True}))
        except Exception:
            pass

    async def notify_message(self, event):
        message = event['message']
        await self.send(text_data=json.dumps({
            'message': message,
            'id': event.get('id'),
            'createdAt': event.get('created_at')
        }))
