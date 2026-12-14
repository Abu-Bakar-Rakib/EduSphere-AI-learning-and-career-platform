from django.urls import path
from .views import AiChatView
from .views_features import (
    OllamaStatusView,
    LectureCopilotView,
    GenerateCurriculumView,
    GenerateQuizView,
    SkillGapAnalysisView
)

urlpatterns = [
    path('chat', AiChatView.as_view(), name='ai_chat'),
    path('ollama-status', OllamaStatusView.as_view(), name='ollama_status'),
    path('lecture-copilot', LectureCopilotView.as_view(), name='lecture_copilot'),
    path('generate-curriculum', GenerateCurriculumView.as_view(), name='generate_curriculum'),
    path('generate-quiz', GenerateQuizView.as_view(), name='generate_quiz'),
    path('skill-gap-analysis', SkillGapAnalysisView.as_view(), name='skill_gap_analysis'),
]
