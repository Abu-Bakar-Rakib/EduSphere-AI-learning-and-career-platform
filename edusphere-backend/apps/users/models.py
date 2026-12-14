from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin


class UserManager(BaseUserManager):
    def create_user(self, email, name, password=None, role='STUDENT', **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, name=name, role=role, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password=None, **extra_fields):
        extra_fields.setdefault('role', 'ADMIN')
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, name, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('STUDENT', 'Student'),
        ('TEACHER', 'Teacher'),
        ('ADMIN', 'Admin'),
    ]

    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='STUDENT')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    dark_mode = models.BooleanField(default=False)
    email_notifications = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    balance = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    total_earnings = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f'{self.name} ({self.email}) - {self.role}'


class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    bio = models.TextField(blank=True, default='')
    avatar = models.ImageField(upload_to='avatars/students/', blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, default='')
    location = models.CharField(max_length=100, blank=True, default='')

    class Meta:
        db_table = 'student_profiles'

    def __str__(self):
        return f'StudentProfile: {self.user.name}'


class TeacherProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='teacher_profile')
    bio = models.TextField(blank=True, default='')
    avatar = models.ImageField(upload_to='avatars/teachers/', blank=True, null=True)
    years_of_experience = models.IntegerField(default=0)
    headline = models.CharField(max_length=255, blank=True, default='')
    working_field = models.CharField(max_length=255, blank=True, default='')
    phone = models.CharField(max_length=50, blank=True, default='')
    location = models.CharField(max_length=100, blank=True, default='')
    linkedin = models.URLField(blank=True, default='')
    website = models.URLField(blank=True, default='')
    github = models.URLField(blank=True, default='')

    class Meta:
        db_table = 'teacher_profiles'

    def __str__(self):
        return f'TeacherProfile: {self.user.name}'


class TeacherEducation(models.Model):
    teacher_profile = models.ForeignKey(TeacherProfile, on_delete=models.CASCADE, related_name='educations')
    degree = models.CharField(max_length=255)
    institution = models.CharField(max_length=255)
    major = models.CharField(max_length=255, blank=True, default='')
    start_date = models.CharField(max_length=50, blank=True, default='')
    end_date = models.CharField(max_length=50, blank=True, default='')
    year = models.IntegerField(null=True, blank=True, default=2024)

    class Meta:
        db_table = 'teacher_educations'

    def __str__(self):
        return f'{self.degree} - {self.institution}'


class TeacherExperience(models.Model):
    teacher_profile = models.ForeignKey(TeacherProfile, on_delete=models.CASCADE, related_name='experiences')
    title = models.CharField(max_length=255)
    company = models.CharField(max_length=255)
    designation = models.CharField(max_length=255, blank=True, default='')
    start_date = models.CharField(max_length=50, blank=True, default='')
    end_date = models.CharField(max_length=50, blank=True, default='')
    duration = models.CharField(max_length=100, blank=True, default='')

    class Meta:
        db_table = 'teacher_experiences'

    def __str__(self):
        return f'{self.title or self.designation} at {self.company}'


class Education(models.Model):
    """Student education history"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='educations')
    degree = models.CharField(max_length=255, blank=True, default='')
    institution = models.CharField(max_length=255, blank=True, default='')
    year = models.IntegerField(null=True, blank=True, default=2024)
    type = models.CharField(max_length=100, blank=True, default='')
    department = models.CharField(max_length=255, blank=True, default='')
    start_year = models.CharField(max_length=20, blank=True, default='')
    end_year = models.CharField(max_length=20, blank=True, default='')
    gpa = models.CharField(max_length=50, blank=True, default='')

    class Meta:
        db_table = 'educations'

    def __str__(self):
        return f'{self.degree or self.type} - {self.institution}'


class AdminProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='admin_profile')

    class Meta:
        db_table = 'admin_profiles'

    def __str__(self):
        return f'AdminProfile: {self.user.name}'


class VerificationCode(models.Model):
    CODE_TYPE_CHOICES = [
        ('RESET_PASSWORD', 'Reset Password'),
        ('EMAIL_VERIFY', 'Email Verify'),
    ]

    email = models.EmailField()
    code = models.CharField(max_length=6)
    code_type = models.CharField(max_length=20, choices=CODE_TYPE_CHOICES, default='RESET_PASSWORD')
    created_at = models.DateTimeField(auto_now_add=True)
    used = models.BooleanField(default=False)

    class Meta:
        db_table = 'verification_codes'

    def __str__(self):
        return f'{self.email} - {self.code_type}'


class Wishlist(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='wishlists')
    course = models.ForeignKey('courses.Course', on_delete=models.CASCADE, related_name='wishlisted_by')
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'wishlists'
        unique_together = ('user', 'course')

    def __str__(self):
        return f'{self.user.name} -> {self.course}'


# ================= GAMIFICATION & RETENTION =================
class UserActivityLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activity_logs')
    date = models.DateField(auto_now_add=True)
    activity_type = models.CharField(max_length=50, default='LEARNING')
    count = models.IntegerField(default=1)

    class Meta:
        db_table = 'user_activity_logs'
        unique_together = ('user', 'date', 'activity_type')
        ordering = ['-date']

    def __str__(self):
        return f'{self.user.name} - {self.activity_type} on {self.date}'


class UserStreak(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='streak')
    current_streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    last_activity_date = models.DateField(null=True, blank=True)

    class Meta:
        db_table = 'user_streaks'

    def __str__(self):
        return f'{self.user.name}: {self.current_streak} days streak'


class UserBadge(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='badges')
    badge_key = models.CharField(max_length=50)
    title = models.CharField(max_length=100)
    description = models.CharField(max_length=255)
    icon = models.CharField(max_length=50, default='award')
    awarded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'user_badges'
        unique_together = ('user', 'badge_key')
        ordering = ['-awarded_at']

    def __str__(self):
        return f'{self.user.name} unlocked {self.title}'
