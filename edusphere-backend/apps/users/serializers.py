from rest_framework import serializers
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import (
    User, StudentProfile, TeacherProfile, TeacherEducation,
    TeacherExperience, Education, AdminProfile, VerificationCode
)


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'password', 'role']
        read_only_fields = ['id']

    def validate_role(self, value):
        role = value.upper()
        if role not in ['STUDENT', 'TEACHER']:
            raise serializers.ValidationError("Role must be either STUDENT or TEACHER.")
        return role

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Email already exists.")
        return value.lower()

    def create(self, validated_data):
        password = validated_data.pop('password')
        role = validated_data.get('role', 'STUDENT').upper()
        user = User.objects.create_user(
            email=validated_data['email'],
            name=validated_data['name'],
            password=password,
            role=role
        )
        if role == 'STUDENT':
            StudentProfile.objects.create(user=user)
        elif role == 'TEACHER':
            TeacherProfile.objects.create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    role = serializers.CharField(required=False, allow_blank=True)

    def validate(self, data):
        email = data.get('email', '').strip().lower()
        password = data.get('password')
        role = data.get('role', '').upper()

        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid email or password.")

        if not user.check_password(password):
            raise serializers.ValidationError("Invalid email or password.")

        if not user.is_active:
            raise serializers.ValidationError("Account is disabled. Please contact administrator.")

        if role == 'ADMIN' and user.role != 'ADMIN' and not user.is_staff and not user.is_superuser:
            raise serializers.ValidationError("Administrator access required.")

        refresh = RefreshToken.for_user(user)
        refresh['sub'] = user.email
        refresh['role'] = user.role
        refresh['name'] = user.name
        refresh['email'] = user.email

        return {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'token': str(refresh.access_token),
            'refresh': str(refresh),
            'darkMode': user.dark_mode,
            'emailNotifications': user.email_notifications,
        }


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'is_active', 'dark_mode', 'email_notifications', 'balance', 'total_earnings', 'created_at']
        read_only_fields = ['id', 'email', 'role', 'created_at']


class EducationSerializer(serializers.ModelSerializer):
    instituteName = serializers.CharField(source='institution', required=False, allow_blank=True)
    startYear = serializers.CharField(source='start_year', required=False, allow_blank=True)
    endYear = serializers.CharField(source='end_year', required=False, allow_blank=True)

    class Meta:
        model = Education
        fields = [
            'id', 'degree', 'institution', 'instituteName', 'year',
            'type', 'department', 'start_year', 'startYear', 'end_year', 'endYear', 'gpa'
        ]

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, 'copy') else dict(data)
        if 'instituteName' in mutable and not mutable.get('institution'):
            mutable['institution'] = mutable['instituteName']
        if 'startYear' in mutable and not mutable.get('start_year'):
            mutable['start_year'] = str(mutable['startYear'])
        if 'endYear' in mutable and not mutable.get('end_year'):
            mutable['end_year'] = str(mutable['endYear'])
        if not mutable.get('year'):
            try:
                mutable['year'] = int(mutable.get('endYear') or mutable.get('startYear') or 2024)
            except (ValueError, TypeError):
                mutable['year'] = 2024
        return super().to_internal_value(mutable)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['instituteName'] = instance.institution or instance.degree or ''
        ret['startYear'] = instance.start_year or ''
        ret['endYear'] = instance.end_year or (str(instance.year) if instance.year else '')
        return ret


class TeacherEducationSerializer(serializers.ModelSerializer):
    startDate = serializers.CharField(source='start_date', required=False, allow_blank=True)
    endDate = serializers.CharField(source='end_date', required=False, allow_blank=True)

    class Meta:
        model = TeacherEducation
        fields = ['id', 'degree', 'institution', 'major', 'year', 'start_date', 'startDate', 'end_date', 'endDate']

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, 'copy') else dict(data)
        if 'startDate' in mutable and not mutable.get('start_date'):
            mutable['start_date'] = str(mutable['startDate'])
        if 'endDate' in mutable and not mutable.get('end_date'):
            mutable['end_date'] = str(mutable['endDate'])
        if not mutable.get('year'):
            try:
                yr_val = mutable.get('endDate') or mutable.get('startDate') or 2024
                mutable['year'] = int(str(yr_val)[:4])
            except (ValueError, TypeError):
                mutable['year'] = 2024
        return super().to_internal_value(mutable)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['startDate'] = instance.start_date or ''
        ret['endDate'] = instance.end_date or ''
        return ret


class TeacherExperienceSerializer(serializers.ModelSerializer):
    designation = serializers.CharField(required=False, allow_blank=True)
    startDate = serializers.CharField(source='start_date', required=False, allow_blank=True)
    endDate = serializers.CharField(source='end_date', required=False, allow_blank=True)

    class Meta:
        model = TeacherExperience
        fields = ['id', 'title', 'company', 'duration', 'designation', 'start_date', 'startDate', 'end_date', 'endDate']

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, 'copy') else dict(data)
        if 'designation' in mutable and not mutable.get('title'):
            mutable['title'] = mutable['designation']
        elif 'title' in mutable and not mutable.get('designation'):
            mutable['designation'] = mutable['title']
        if 'startDate' in mutable and not mutable.get('start_date'):
            mutable['start_date'] = str(mutable['startDate'])
        if 'endDate' in mutable and not mutable.get('end_date'):
            mutable['end_date'] = str(mutable['endDate'])
        if not mutable.get('duration'):
            s = mutable.get('startDate') or ''
            e = mutable.get('endDate') or 'Present'
            mutable['duration'] = f"{s} - {e}" if s else 'Current'
        return super().to_internal_value(mutable)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['designation'] = instance.designation or instance.title or ''
        ret['startDate'] = instance.start_date or ''
        ret['endDate'] = instance.end_date or ''
        return ret


class StudentProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', required=False)
    email = serializers.EmailField(source='user.email', read_only=True)
    role = serializers.CharField(source='user.role', read_only=True)
    educations = EducationSerializer(source='user.educations', many=True, read_only=True)

    class Meta:
        model = StudentProfile
        fields = ['id', 'name', 'email', 'role', 'bio', 'avatar', 'phone', 'location', 'educations']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if 'name' in user_data:
            instance.user.name = user_data['name']
            instance.user.save()
        return super().update(instance, validated_data)


class TeacherProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', required=False)
    email = serializers.EmailField(source='user.email', read_only=True)
    role = serializers.CharField(source='user.role', read_only=True)
    workingField = serializers.CharField(source='working_field', required=False, allow_blank=True)
    experienceYears = serializers.IntegerField(source='years_of_experience', required=False)
    educations = serializers.SerializerMethodField()
    experiences = serializers.SerializerMethodField()
    coursesCount = serializers.SerializerMethodField()
    studentsCount = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()

    class Meta:
        model = TeacherProfile
        fields = [
            'id', 'name', 'email', 'role', 'bio', 'avatar',
            'years_of_experience', 'experienceYears',
            'headline', 'working_field', 'workingField',
            'phone', 'location', 'linkedin', 'website', 'github',
            'educations', 'experiences', 'coursesCount', 'studentsCount', 'rating'
        ]

    def get_educations(self, obj):
        seen = set()
        unique_edus = []
        for edu in obj.educations.order_by('id'):
            deg = (edu.degree or '').strip().lower()
            inst = (edu.institution or '').strip().lower()
            key = (deg, inst)
            if key not in seen and (deg or inst):
                seen.add(key)
                unique_edus.append(edu)
        return TeacherEducationSerializer(unique_edus, many=True).data

    def get_experiences(self, obj):
        seen = set()
        unique_exps = []
        for exp in obj.experiences.order_by('id'):
            desig = (exp.designation or exp.title or '').strip().lower()
            comp = (exp.company or '').strip().lower()
            key = (desig, comp)
            if key not in seen and (desig or comp):
                seen.add(key)
                unique_exps.append(exp)
        return TeacherExperienceSerializer(unique_exps, many=True).data

    def get_coursesCount(self, obj):
        from apps.courses.models import Course
        return Course.objects.filter(teacher=obj.user).count()

    def get_studentsCount(self, obj):
        from apps.courses.models import Enrollment
        return Enrollment.objects.filter(course__teacher=obj.user, status='ACTIVE').values('student').distinct().count()

    def get_rating(self, obj):
        from apps.reviews.models import Review
        from django.db.models import Avg
        avg = Review.objects.filter(course__teacher=obj.user).aggregate(Avg('rating'))['rating__avg']
        return round(avg, 1) if avg else 4.9

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, 'copy') else dict(data)
        if 'workingField' in mutable and not mutable.get('working_field'):
            mutable['working_field'] = mutable['workingField']
            if not mutable.get('headline'):
                mutable['headline'] = mutable['workingField']
        elif 'headline' in mutable and not mutable.get('working_field'):
            mutable['working_field'] = mutable['headline']
        if 'experienceYears' in mutable and not mutable.get('years_of_experience'):
            mutable['years_of_experience'] = mutable['experienceYears']
        return super().to_internal_value(mutable)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['workingField'] = instance.working_field or instance.headline or ''
        ret['experienceYears'] = instance.years_of_experience or 0
        return ret

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if 'name' in user_data:
            instance.user.name = user_data['name']
            instance.user.save()
        return super().update(instance, validated_data)


class AdminProfileSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', required=False)
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = AdminProfile
        fields = ['id', 'name', 'email']
