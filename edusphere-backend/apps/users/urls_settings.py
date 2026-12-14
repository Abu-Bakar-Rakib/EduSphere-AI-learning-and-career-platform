from django.urls import path
from .views_settings import (
    RequestVerificationView,
    UpdateEmailView,
    UpdatePasswordView,
    UpdatePreferencesView,
    DeleteAccountView
)

urlpatterns = [
    path('request-verification', RequestVerificationView.as_view(), name='user_request_verification'),
    path('email', UpdateEmailView.as_view(), name='user_update_email'),
    path('password', UpdatePasswordView.as_view(), name='user_update_password'),
    path('preferences', UpdatePreferencesView.as_view(), name='user_update_preferences'),
    path('', DeleteAccountView.as_view(), name='user_delete_account'),
]
