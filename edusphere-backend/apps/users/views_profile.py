from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import (
    User, StudentProfile, TeacherProfile, TeacherEducation,
    TeacherExperience, Education, AdminProfile
)
from .serializers import (
    StudentProfileSerializer, TeacherProfileSerializer, AdminProfileSerializer,
    EducationSerializer, TeacherEducationSerializer, TeacherExperienceSerializer
)
from .permissions import IsStudent, IsTeacher, IsAdmin


# ================= STUDENT PROFILE =================
class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = StudentProfile.objects.get_or_create(user=request.user)
        serializer = StudentProfileSerializer(profile, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        profile, _ = StudentProfile.objects.get_or_create(user=request.user)
        serializer = StudentProfileSerializer(profile, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request):
        return self.post(request)


class StudentEducationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        educations = Education.objects.filter(user=request.user)
        serializer = EducationSerializer(educations, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = EducationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class StudentEducationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        edu = Education.objects.filter(id=pk, user=request.user).first()
        if not edu:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = EducationSerializer(edu, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        edu = Education.objects.filter(id=pk, user=request.user).first()
        if not edu:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        edu.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ================= TEACHER PROFILE =================
class TeacherProfileMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        serializer = TeacherProfileSerializer(profile, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        serializer = TeacherProfileSerializer(profile, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request):
        return self.post(request)


class TeacherProfilePublicDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, teacher_id):
        profile = TeacherProfile.objects.filter(user_id=teacher_id).first()
        if not profile:
            return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = TeacherProfileSerializer(profile, context={'request': request})
        return Response(serializer.data)


class TeacherEducationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        seen = set()
        unique_edus = []
        for edu in profile.educations.order_by('id'):
            deg = (edu.degree or '').strip().lower()
            inst = (edu.institution or '').strip().lower()
            key = (deg, inst)
            if key not in seen and (deg or inst):
                seen.add(key)
                unique_edus.append(edu)
        serializer = TeacherEducationSerializer(unique_edus, many=True)
        return Response(serializer.data)

    def post(self, request):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        serializer = TeacherEducationSerializer(data=request.data)
        if serializer.is_valid():
            deg = (serializer.validated_data.get('degree') or '').strip()
            inst = (serializer.validated_data.get('institution') or '').strip()
            existing = TeacherEducation.objects.filter(
                teacher_profile=profile,
                degree__iexact=deg,
                institution__iexact=inst
            ).first()
            if existing:
                for k, v in serializer.validated_data.items():
                    setattr(existing, k, v)
                existing.save()
                return Response(TeacherEducationSerializer(existing).data, status=status.HTTP_200_OK)

            serializer.save(teacher_profile=profile)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TeacherEducationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        edu = TeacherEducation.objects.filter(id=pk, teacher_profile=profile).first()
        if not edu:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = TeacherEducationSerializer(edu, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        edu = TeacherEducation.objects.filter(id=pk, teacher_profile=profile).first()
        if not edu:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        edu.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherExperienceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        seen = set()
        unique_exps = []
        for exp in profile.experiences.order_by('id'):
            desig = (exp.designation or exp.title or '').strip().lower()
            comp = (exp.company or '').strip().lower()
            key = (desig, comp)
            if key not in seen and (desig or comp):
                seen.add(key)
                unique_exps.append(exp)
        serializer = TeacherExperienceSerializer(unique_exps, many=True)
        return Response(serializer.data)

    def post(self, request):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        serializer = TeacherExperienceSerializer(data=request.data)
        if serializer.is_valid():
            title = (serializer.validated_data.get('title') or serializer.validated_data.get('designation') or '').strip()
            company = (serializer.validated_data.get('company') or '').strip()
            from django.db.models import Q
            existing = TeacherExperience.objects.filter(
                teacher_profile=profile,
                company__iexact=company
            ).filter(
                Q(title__iexact=title) | Q(designation__iexact=title)
            ).first()

            if existing:
                for k, v in serializer.validated_data.items():
                    setattr(existing, k, v)
                existing.save()
                return Response(TeacherExperienceSerializer(existing).data, status=status.HTTP_200_OK)

            serializer.save(teacher_profile=profile)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TeacherExperienceDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        exp = TeacherExperience.objects.filter(id=pk, teacher_profile=profile).first()
        if not exp:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = TeacherExperienceSerializer(exp, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        profile, _ = TeacherProfile.objects.get_or_create(user=request.user)
        exp = TeacherExperience.objects.filter(id=pk, teacher_profile=profile).first()
        if not exp:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        exp.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ================= PUBLIC TEACHERS / MENTORS =================
class PublicTeacherListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        teachers = User.objects.filter(role='TEACHER', is_active=True).select_related('teacher_profile')
        from apps.courses.models import Enrollment, Course
        from apps.reviews.models import Review
        from django.db.models import Avg

        data = []
        for t in teachers:
            profile = getattr(t, 'teacher_profile', None)
            avatar_url = request.build_absolute_uri(profile.avatar.url) if profile and profile.avatar else None

            # Deduplicate experiences
            seen_exp = set()
            experiences = []
            if profile:
                for e in profile.experiences.all():
                    desig = e.designation or e.title or ''
                    comp = e.company or ''
                    key = (desig.strip().lower(), comp.strip().lower())
                    if key not in seen_exp and (desig or comp):
                        seen_exp.add(key)
                        experiences.append({
                            'designation': desig,
                            'company': comp,
                            'duration': e.duration or (f"{e.start_date} - {e.end_date}" if e.start_date else 'Current')
                        })

            published_courses = t.courses.filter(published=True)
            course_count = published_courses.count()

            # Active students count
            students_count = Enrollment.objects.filter(course__teacher=t, status='ACTIVE').values('student').distinct().count()

            # Review calculation
            avg_rating = Review.objects.filter(course__teacher=t).aggregate(Avg('rating'))['rating__avg']
            rating = round(avg_rating, 1) if avg_rating else 4.9
            reviews_count = Review.objects.filter(course__teacher=t).count()

            # Derived skills based on headline / courses
            headline = profile.headline if profile else ''
            skills = []
            hl_lower = (headline or '').lower()
            if 'full-stack' in hl_lower or 'web' in hl_lower:
                skills = ['React', 'Python', 'Full-Stack', 'Django', 'REST APIs']
            elif 'ai' in hl_lower or 'machine learning' in hl_lower or 'vision' in hl_lower:
                skills = ['PyTorch', 'TensorFlow', 'Deep Learning', 'Computer Vision', 'Python']
            elif 'cloud' in hl_lower or 'devops' in hl_lower:
                skills = ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform']
            elif 'cybersecurity' in hl_lower:
                skills = ['Ethical Hacking', 'Network Security', 'Cryptography', 'Linux', 'Threat Analysis']
            elif 'data' in hl_lower:
                skills = ['Pandas', 'SQL', 'Data Pipelines', 'Spark', 'Tableau']
            else:
                skills = ['Software Architecture', 'System Design', 'Algorithms', 'Best Practices']

            data.append({
                'id': t.id,
                'name': t.name,
                'email': t.email,
                'headline': headline or (profile.working_field if profile else '') or 'Senior Technology Educator',
                'bio': profile.bio if profile else '',
                'field': headline or (profile.working_field if profile else '') or 'Technology & Software',
                'avatar': avatar_url,
                'yearsOfExperience': profile.years_of_experience if profile else 0,
                'experienceYears': profile.years_of_experience if profile else 0,
                'courseCount': course_count,
                'totalCourses': course_count,
                'studentsCount': students_count,
                'rating': rating,
                'reviewsCount': reviews_count,
                'skills': skills,
                'experiences': experiences,
                'linkedin': profile.linkedin if profile else '',
                'website': profile.website if profile else '',
                'github': profile.github if profile else '',
            })
        return Response(data)
