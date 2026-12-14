import random
import string
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.core.mail import send_mail
from django.conf import settings
from .models import User, VerificationCode


class RequestVerificationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        req_type = request.data.get('type', 'EMAIL_VERIFY')
        user = request.user
        code = ''.join(random.choices(string.digits, k=6))

        VerificationCode.objects.filter(email=user.email, code_type=req_type).update(used=True)
        VerificationCode.objects.create(
            email=user.email,
            code=code,
            code_type=req_type
        )

        try:
            send_mail(
                subject='Verification Code - EduSphere LMS',
                message=f'Your verification code is: {code}',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=True
            )
        except Exception:
            pass

        return Response({'message': 'Verification code sent.'}, status=status.HTTP_200_OK)


class UpdateEmailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        new_email = request.data.get('email', '').strip().lower()
        code = request.data.get('code', '').strip()

        if not new_email:
            return Response({'error': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(email__iexact=new_email).exclude(id=request.user.id).exists():
            return Response({'error': 'Email is already taken.'}, status=status.HTTP_400_BAD_REQUEST)

        # If code provided, verify it
        if code:
            record = VerificationCode.objects.filter(
                email=request.user.email,
                code=code,
                used=False
            ).order_by('-created_at').first()
            if not record:
                return Response({'error': 'Invalid or expired code.'}, status=status.HTTP_400_BAD_REQUEST)
            record.used = True
            record.save()

        user = request.user
        user.email = new_email
        user.save()
        return Response({'message': 'Email updated successfully.', 'email': user.email}, status=status.HTTP_200_OK)


class UpdatePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        old_password = request.data.get('oldPassword') or request.data.get('old_password')
        new_password = request.data.get('newPassword') or request.data.get('new_password')
        code = request.data.get('code', '').strip()

        user = request.user
        if old_password and not user.check_password(old_password):
            return Response({'error': 'Current password does not match.'}, status=status.HTTP_400_BAD_REQUEST)

        if code:
            record = VerificationCode.objects.filter(
                email=user.email,
                code=code,
                used=False
            ).order_by('-created_at').first()
            if not record:
                return Response({'error': 'Invalid or expired code.'}, status=status.HTTP_400_BAD_REQUEST)
            record.used = True
            record.save()

        if not new_password or len(new_password) < 6:
            return Response({'error': 'New password must be at least 6 characters.'}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({'message': 'Password updated successfully.'}, status=status.HTTP_200_OK)


class UpdatePreferencesView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        user = request.user
        dark_mode = request.data.get('darkMode')
        email_notifications = request.data.get('emailNotifications')

        if dark_mode is not None:
            user.dark_mode = bool(dark_mode)
        if email_notifications is not None:
            user.email_notifications = bool(email_notifications)

        user.save()
        return Response({
            'darkMode': user.dark_mode,
            'emailNotifications': user.email_notifications
        }, status=status.HTTP_200_OK)


class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        user = request.user
        user.is_active = False
        user.save()
        return Response({'message': 'Account deactivated.'}, status=status.HTTP_200_OK)
