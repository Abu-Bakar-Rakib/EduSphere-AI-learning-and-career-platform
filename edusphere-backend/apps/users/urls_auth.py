from django.urls import path
from .views_auth import (
    RegisterView,
    LoginView,
    CheckEmailView,
    ForgotPasswordView,
    ResetPasswordView
)

urlpatterns = [
    path('register', RegisterView.as_view(), name='auth_register'),
    path('login', LoginView.as_view(), name='auth_login'),
    path('check-email', CheckEmailView.as_view(), name='auth_check_email'),
    path('forgot-password', ForgotPasswordView.as_view(), name='auth_forgot_password'),
    path('reset-password', ResetPasswordView.as_view(), name='auth_reset_password'),
]
