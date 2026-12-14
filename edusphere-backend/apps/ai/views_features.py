"""
REST API Views for EduSphere Advanced AI Capabilities
Supports Ollama Local LLMs with Intelligent Zero-Downtime Fallback.
"""

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from .ai_engine import EduSphereAiEngine, check_ollama_available


class OllamaStatusView(APIView):
    """
    GET /api/ai/ollama-status
    Checks whether local Ollama server is running and configured model is pulled.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        status_info = check_ollama_available()
        return Response(status_info, status=status.HTTP_200_OK)


class LectureCopilotView(APIView):
    """
    POST /api/ai/lecture-copilot
    Body: { courseId, lectureId, action ("SUMMARY" | "EXPLAIN" | "FLASHCARDS"), query }
    """
    permission_classes = [AllowAny]

    def post(self, request):
        course_id = request.data.get('courseId')
        lecture_id = request.data.get('lectureId')
        action = request.data.get('action', 'SUMMARY').upper()
        query = request.data.get('query', '')

        result = EduSphereAiEngine.lecture_copilot(
            course_id=course_id,
            lecture_id=lecture_id,
            action=action,
            query=query
        )
        return Response(result, status=status.HTTP_200_OK)


class GenerateCurriculumView(APIView):
    """
    POST /api/ai/generate-curriculum
    Body: { topic, level, targetAudience }
    Generates syllabus, outline, and lecture breakdown for teachers.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        topic = request.data.get('topic', '').strip()
        level = request.data.get('level', 'All Levels')
        target_audience = request.data.get('targetAudience', 'Students & Developers')

        if not topic:
            return Response({'error': 'Please provide a course topic'}, status=status.HTTP_400_BAD_REQUEST)

        curriculum = EduSphereAiEngine.generate_curriculum(
            topic=topic,
            level=level,
            target_audience=target_audience
        )
        return Response(curriculum, status=status.HTTP_200_OK)


class GenerateQuizView(APIView):
    """
    POST /api/ai/generate-quiz
    Body: { courseId, topic, numQuestions }
    Generates multiple choice questions with answers and explanations.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        course_id = request.data.get('courseId')
        topic = request.data.get('topic')
        num_questions = int(request.data.get('numQuestions', 5))

        quiz_data = EduSphereAiEngine.generate_quiz(
            course_id=course_id,
            topic=topic,
            num_questions=min(max(num_questions, 1), 10)
        )
        return Response(quiz_data, status=status.HTTP_200_OK)


class SkillGapAnalysisView(APIView):
    """
    POST /api/ai/skill-gap-analysis
    Body: { targetRole }
    Compares student learning history with 21+ tech roles to identify skill gaps.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        target_role = request.data.get('targetRole', 'Full-Stack Engineer')
        user = request.user if (request.user and request.user.is_authenticated) else None

        analysis = EduSphereAiEngine.analyze_skill_gap(
            user=user,
            target_role=target_role
        )
        return Response(analysis, status=status.HTTP_200_OK)
