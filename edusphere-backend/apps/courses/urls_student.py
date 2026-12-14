from django.urls import path
from .views_student import (
    EnrollmentStatusView,
    EnrollCourseView,
    UnenrollCourseView,
    ConfirmPaymentView,
    MyEnrollmentsView,
    CourseProgressDetailView,
    ResumeCourseView,
    CompleteLectureView,
    StudentLectureDetailView,
    CompletedCoursesView,
)

urlpatterns = [
    # Enrollments
    path('enrollments/<int:course_id>/status', EnrollmentStatusView.as_view(), name='student_enrollment_status'),
    path('enrollments/<int:course_id>/unenroll', UnenrollCourseView.as_view(), name='student_unenroll'),
    path('enrollments/<int:course_id>', EnrollCourseView.as_view(), name='student_enroll'),
    path('enrollments/<int:course_id>/confirm', ConfirmPaymentView.as_view(), name='student_confirm_payment'),
    path('enrollments', MyEnrollmentsView.as_view(), name='student_enrollments'),

    # Course Progress & Lectures
    path('course/progress/<int:course_id>', CourseProgressDetailView.as_view(), name='student_course_progress'),
    path('course/<int:course_id>/resume', ResumeCourseView.as_view(), name='student_course_resume'),
    path('course/lecture/<int:lecture_id>/complete', CompleteLectureView.as_view(), name='student_complete_lecture'),
    path('lectures/<int:lecture_id>', StudentLectureDetailView.as_view(), name='student_lecture_detail'),

    # Completed courses
    path('course/completed', CompletedCoursesView.as_view(), name='student_course_completed'),
    path('courses/completed', CompletedCoursesView.as_view(), name='student_courses_completed'),
]
