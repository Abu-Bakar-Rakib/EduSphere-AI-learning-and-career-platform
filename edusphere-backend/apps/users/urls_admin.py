from django.urls import path
from .views_admin import (
    AdminDashboardView,
    AdminTeacherListView,
    AdminTeacherDetailView,
    AdminTeacherToggleView,
    AdminStudentListView,
    AdminStudentDetailView,
    AdminStudentToggleView,
    AdminCourseListView,
    AdminCourseDetailView,
    AdminCourseToggleView,
    AdminCoursePublishView,
    AdminReportsView,
    AdminAuditLogsView,
    AdminAuditLogsCsvView,
    AdminRevenueCsvView,
    AdminProfileView,
)

urlpatterns = [
    # Dashboard
    path('dashboard', AdminDashboardView.as_view(), name='admin_dashboard'),

    # Teachers
    path('teachers', AdminTeacherListView.as_view(), name='admin_teachers'),
    path('teachers/<int:pk>', AdminTeacherDetailView.as_view(), name='admin_teacher_detail'),
    path('teachers/<int:pk>/toggle', AdminTeacherToggleView.as_view(), name='admin_teacher_toggle'),

    # Students
    path('students', AdminStudentListView.as_view(), name='admin_students'),
    path('students/<int:pk>', AdminStudentDetailView.as_view(), name='admin_student_detail'),
    path('students/<int:pk>/toggle', AdminStudentToggleView.as_view(), name='admin_student_toggle'),

    # Courses
    path('courses', AdminCourseListView.as_view(), name='admin_courses'),
    path('courses/<int:pk>', AdminCourseDetailView.as_view(), name='admin_course_detail'),
    path('courses/<int:pk>/toggle', AdminCourseToggleView.as_view(), name='admin_course_toggle'),
    path('courses/<int:pk>/publish', AdminCoursePublishView.as_view(), name='admin_course_publish'),

    # Reports & Logs
    path('reports', AdminReportsView.as_view(), name='admin_reports'),
    path('reports/download', AdminRevenueCsvView.as_view(), name='admin_reports_download'),
    path('reports/audit-logs', AdminAuditLogsView.as_view(), name='admin_audit_logs'),
    path('reports/audit-logs/csv', AdminAuditLogsCsvView.as_view(), name='admin_audit_logs_csv'),
    path('reports/revenue/csv', AdminRevenueCsvView.as_view(), name='admin_revenue_csv'),

    # Profile
    path('profile/me', AdminProfileView.as_view(), name='admin_profile_me'),
    path('profile', AdminProfileView.as_view(), name='admin_profile'),
]
