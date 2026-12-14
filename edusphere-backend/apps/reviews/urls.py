from django.urls import path
from .views import CourseReviewListView, CreateReviewView, DeleteReviewView

urlpatterns = [
    path('', CreateReviewView.as_view(), name='reviews_create'),
    path('course/<int:course_id>', CourseReviewListView.as_view(), name='reviews_by_course'),
    path('<int:pk>', DeleteReviewView.as_view(), name='reviews_delete'),
]
