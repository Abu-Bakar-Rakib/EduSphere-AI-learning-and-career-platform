from django.urls import path
from .views import (
    QuizByCourseView,
    QuizSubmitView,
    QuizStudentResultView,
    QuizManageView,
    QuizResultsForCourseView,
    AssignmentUploadView,
)

urlpatterns = [
    path('course/<int:course_id>', QuizByCourseView.as_view(), name='quiz_by_course'),
    path('submit', QuizSubmitView.as_view(), name='quiz_submit'),
    path('result/<int:course_id>', QuizStudentResultView.as_view(), name='quiz_student_result'),
    path('manage/<int:course_id>', QuizManageView.as_view(), name='quiz_manage'),
    path('results/<int:course_id>', QuizResultsForCourseView.as_view(), name='quiz_results_course'),
]
