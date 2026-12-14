from django.urls import path
from .views import (
    NotificationListView,
    NotificationMarkReadView,
    NotificationMarkAllReadView,
)

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification_list'),
    path('user/<int:user_id>', NotificationListView.as_view(), name='notification_user_list'),
    path('read/<int:pk>', NotificationMarkReadView.as_view(), name='notification_read'),
    path('<int:pk>/read', NotificationMarkReadView.as_view(), name='notification_mark_read'),
    path('read-all', NotificationMarkAllReadView.as_view(), name='notification_read_all'),
]
