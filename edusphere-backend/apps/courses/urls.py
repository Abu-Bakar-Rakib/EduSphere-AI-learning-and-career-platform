from django.urls import path
from .views import (
    CourseListView,
    CourseDetailView,
    CourseFilterView,
    CourseCategoriesView,
)
from .views_interactive import (
    CourseDiscussionListCreateView,
    DiscussionReplyCreateView,
    DiscussionToggleResolveView,
    LectureNoteListCreateView,
    LectureNoteDetailView,
)

urlpatterns = [
    path('', CourseListView.as_view(), name='course_list'),
    path('filter', CourseFilterView.as_view(), name='course_filter'),
    path('categories', CourseCategoriesView.as_view(), name='course_categories'),
    path('<int:pk>', CourseDetailView.as_view(), name='course_detail'),
    path('<int:pk>/', CourseDetailView.as_view(), name='course_detail_slash'),

    # Interactive Learning: Q&A Discussions
    path('<int:course_id>/discussions', CourseDiscussionListCreateView.as_view(), name='course_discussions'),
    path('discussions/<int:discussion_id>/replies', DiscussionReplyCreateView.as_view(), name='discussion_replies'),
    path('discussions/<int:discussion_id>/resolve', DiscussionToggleResolveView.as_view(), name='discussion_resolve'),

    # Interactive Learning: Timestamped Lecture Notes
    path('lectures/<int:lecture_id>/notes', LectureNoteListCreateView.as_view(), name='lecture_notes'),
    path('notes/<int:pk>', LectureNoteDetailView.as_view(), name='lecture_note_detail'),
]
