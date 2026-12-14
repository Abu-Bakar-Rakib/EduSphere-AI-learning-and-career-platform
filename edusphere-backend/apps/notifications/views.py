from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import Notification


class NotificationListView(APIView):
    """
    GET /api/notifications
    GET /api/notifications/user/<user_id>?role=...
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, user_id=None):
        target_user = request.user
        notifications = Notification.objects.filter(user=target_user).order_by('-created_at')

        data = [
            {
                'id': n.id,
                'message': n.message,
                'read': n.is_read,
                'isRead': n.is_read,
                'createdAt': n.created_at.isoformat(),
            }
            for n in notifications
        ]
        return Response(data)


class NotificationMarkReadView(APIView):
    """
    POST /api/notifications/read/<pk>
    POST /api/notifications/<pk>/read
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        notif = get_object_or_404(Notification, id=pk, user=request.user)
        notif.is_read = True
        notif.save()
        return Response({'message': 'Marked as read', 'id': notif.id})


class NotificationMarkAllReadView(APIView):
    """POST /api/notifications/read-all"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'message': 'All notifications marked as read'})
