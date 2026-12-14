from django.urls import path
from .views_teacher import (
    TeacherCourseListMyView,
    TeacherCourseCreateView,
    TeacherCourseDetailView,
    TeacherCoursePublishView,
    TeacherCourseUnpublishView,
    TeacherLectureListCreateView,
    TeacherLectureDetailView,
    TeacherLectureReorderView,
    TeacherDashboardView,
)

urlpatterns = [
    # Dashboard
    path('dashboard', TeacherDashboardView.as_view(), name='teacher_dashboard'),

    # Courses
    path('courses/my', TeacherCourseListMyView.as_view(), name='teacher_courses_my'),
    path('courses', TeacherCourseCreateView.as_view(), name='teacher_course_create'),
    path('courses/<int:pk>', TeacherCourseDetailView.as_view(), name='teacher_course_detail'),
    path('courses/<int:pk>/publish', TeacherCoursePublishView.as_view(), name='teacher_course_publish'),
    path('courses/<int:pk>/unpublish', TeacherCourseUnpublishView.as_view(), name='teacher_course_unpublish'),

    # Lectures
    path('courses/<int:course_id>/lectures', TeacherLectureListCreateView.as_view(), name='teacher_lecture_list_create'),
    path('courses/<int:course_id>/lectures/reorder', TeacherLectureReorderView.as_view(), name='teacher_lecture_reorder'),
    path('lectures/<int:pk>', TeacherLectureDetailView.as_view(), name='teacher_lecture_detail'),
]
