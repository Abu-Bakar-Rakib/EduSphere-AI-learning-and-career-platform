from django.urls import path
from .views_profile import PublicTeacherListView, TeacherProfilePublicDetailView

urlpatterns = [
    path('', PublicTeacherListView.as_view(), name='public_teachers_list'),
    path('<int:teacher_id>', TeacherProfilePublicDetailView.as_view(), name='public_teacher_detail'),
]
