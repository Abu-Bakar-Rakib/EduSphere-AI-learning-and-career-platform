from django.core.management.base import BaseCommand
from apps.users.models import User, AdminProfile


class Command(BaseCommand):
    help = 'Seeds a default administrator user'

    def handle(self, *args, **kwargs):
        admin_email = 'admin@lms.com'
        if not User.objects.filter(email=admin_email).exists():
            admin = User.objects.create_superuser(
                email=admin_email,
                name='System Administrator',
                password='admin123',
                role='ADMIN'
            )
            AdminProfile.objects.get_or_create(user=admin)
            self.stdout.write(self.style.SUCCESS(f'Successfully created default admin: {admin_email} / admin123'))
        else:
            self.stdout.write(self.style.WARNING(f'Admin {admin_email} already exists.'))
