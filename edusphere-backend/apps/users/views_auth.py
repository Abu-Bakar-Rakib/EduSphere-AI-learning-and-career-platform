import random
import string
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from django.core.mail import send_mail
from django.conf import settings
from .models import User, VerificationCode
from .serializers import UserRegistrationSerializer, LoginSerializer


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'role': user.role
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            return Response(serializer.validated_data, status=status.HTTP_200_OK)
        errors = serializer.errors
        msg = "Invalid email or password"
        if 'non_field_errors' in errors and errors['non_field_errors']:
            msg = str(errors['non_field_errors'][0])
        elif 'email' in errors and errors['email']:
            msg = str(errors['email'][0])
        elif 'password' in errors and errors['password']:
            msg = str(errors['password'][0])
        return Response({'message': msg, 'detail': msg, **errors}, status=status.HTTP_400_BAD_REQUEST)


class CheckEmailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        email = request.query_params.get('email', '').strip()
        exists = User.objects.filter(email__iexact=email).exists()
        return Response(exists, status=status.HTTP_200_OK)


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.filter(email__iexact=email).first()
        if not user:
            # Don't reveal user existence for security, return ok
            return Response({'message': 'If an account exists, a reset code has been sent.'}, status=status.HTTP_200_OK)

        code = ''.join(random.choices(string.digits, k=6))
        VerificationCode.objects.filter(email__iexact=email, code_type='RESET_PASSWORD').update(used=True)
        VerificationCode.objects.create(
            email=email,
            code=code,
            code_type='RESET_PASSWORD'
        )

        try:
            send_mail(
                subject='Password Reset Code - EduSphere LMS',
                message=f'Your password reset code is: {code}\nThis code will expire shortly.',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=True
            )
        except Exception:
            pass

        return Response({'message': 'Verification code sent.'}, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        code = request.data.get('code', '').strip()
        new_password = request.data.get('newPassword') or request.data.get('new_password')

        if not email or not code or not new_password:
            return Response({'error': 'Email, code and newPassword are required.'}, status=status.HTTP_400_BAD_REQUEST)

        record = VerificationCode.objects.filter(
            email__iexact=email,
            code=code,
            code_type='RESET_PASSWORD',
            used=False
        ).order_by('-created_at').first()

        if not record:
            return Response({'error': 'Invalid or expired verification code.'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

        user.set_password(new_password)
        user.save()

        record.used = True
        record.save()

        return Response({'message': 'Password has been reset successfully.'}, status=status.HTTP_200_OK)
