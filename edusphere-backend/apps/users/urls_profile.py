from django.urls import path
from .views_profile import (
    StudentProfileView,
    StudentEducationListCreateView,
    StudentEducationDetailView,
    TeacherProfileMeView,
    TeacherProfilePublicDetailView,
    TeacherEducationView,
    TeacherEducationDetailView,
    TeacherExperienceView,
    TeacherExperienceDetailView,
)

urlpatterns = [
    # Student Profile
    path('student/profile', StudentProfileView.as_view(), name='student_profile'),
    path('student/profile/me', StudentProfileView.as_view(), name='student_profile_me'),
    path('student/education', StudentEducationListCreateView.as_view(), name='student_education'),
    path('student/education/<int:pk>', StudentEducationDetailView.as_view(), name='student_education_detail'),

    # Teacher Profile
    path('teacher/profile', TeacherProfileMeView.as_view(), name='teacher_profile'),
    path('teacher/profile/me', TeacherProfileMeView.as_view(), name='teacher_profile_me'),
    path('teacher/profile/<int:teacher_id>', TeacherProfilePublicDetailView.as_view(), name='teacher_profile_public'),
    path('teacher/education/me', TeacherEducationView.as_view(), name='teacher_education_me'),
    path('teacher/education', TeacherEducationView.as_view(), name='teacher_education'),
    path('teacher/education/<int:pk>', TeacherEducationDetailView.as_view(), name='teacher_education_detail'),
    path('teacher/experience/me', TeacherExperienceView.as_view(), name='teacher_experience_me'),
    path('teacher/experience', TeacherExperienceView.as_view(), name='teacher_experience'),
    path('teacher/experience/<int:pk>', TeacherExperienceDetailView.as_view(), name='teacher_experience_detail'),
]
