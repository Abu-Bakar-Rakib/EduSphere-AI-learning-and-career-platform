import os
import uuid
from django.utils.text import get_valid_filename
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404
from django.conf import settings
from apps.users.permissions import IsTeacher
from .models import Quiz, Question, QuizResult
from apps.courses.models import Course, CourseProgress, Enrollment
from apps.certificates.models import Certificate


class QuizByCourseView(APIView):
    """GET /api/quizzes/course/<course_id>"""
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        quiz = Quiz.objects.filter(course_id=course_id).prefetch_related('questions').first()
        if not quiz:
            return Response({'error': 'Quiz not found for this course.'}, status=status.HTTP_404_NOT_FOUND)

        questions = [
            {
                'id': q.id,
                'questionText': q.question_text,
                'optionA': q.option_a,
                'optionB': q.option_b,
                'optionC': q.option_c,
                'optionD': q.option_d,
                'questionType': q.question_type,
                'type': 'MULTIPLE_CHOICE',
                'options': [opt for opt in [q.option_a, q.option_b, q.option_c, q.option_d] if opt],
                'extraData': {},
            }
            for q in quiz.questions.all()
        ]

        return Response({
            'id': quiz.id,
            'title': quiz.title,
            'timeLimit': quiz.time_limit,
            'courseId': quiz.course_id,
            'questions': questions
        })


class QuizSubmitView(APIView):
    """
    POST /api/quizzes/submit
    Body: { courseId, answers: { questionId: answer } or [{ questionId, answer, selectedOptionIndex }] }
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data
        course_id = data.get('courseId') or data.get('course_id')
        quiz_id = data.get('quizId') or data.get('quiz_id')

        if not quiz_id and course_id:
            quiz = Quiz.objects.filter(course_id=course_id).first()
        elif quiz_id:
            quiz = Quiz.objects.filter(id=quiz_id).first()
        else:
            return Response({'error': 'courseId or quizId required.'}, status=status.HTTP_400_BAD_REQUEST)

        if not quiz:
            return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)

        raw_answers = data.get('answers', {})
        answers = {}
        if isinstance(raw_answers, list):
            for item in raw_answers:
                qid = item.get('questionId') or item.get('question_id')
                ans = item.get('answer')
                if ans is None and item.get('selectedOptionIndex') is not None:
                    idx = int(item['selectedOptionIndex'])
                    ans = chr(65 + idx) if 0 <= idx <= 3 else ''
                elif ans is None:
                    ans = item.get('textResponse', '')
                if qid:
                    answers[str(qid)] = str(ans)
        elif isinstance(raw_answers, dict):
            for k, v in raw_answers.items():
                if isinstance(v, int):
                    answers[str(k)] = chr(65 + v) if 0 <= v <= 3 else str(v)
                else:
                    answers[str(k)] = str(v)

        questions = quiz.questions.all()
        total = questions.count()
        correct = 0

        for q in questions:
            user_ans = str(answers.get(str(q.id), '')).strip().upper()
            if user_ans and user_ans == q.correct_answer.strip().upper():
                correct += 1

        score = round((correct / total * 100), 1) if total > 0 else 0
        passed = score >= 70

        result, _ = QuizResult.objects.update_or_create(
            student=request.user,
            quiz=quiz,
            defaults={'score': score, 'passed': passed}
        )

        if passed:
            total_lectures = quiz.course.lectures.count() or 1
            progress, _ = CourseProgress.objects.get_or_create(
                student=request.user,
                course=quiz.course,
                defaults={
                    'total_lectures': total_lectures,
                    'completed_lectures': total_lectures,
                    'completed': True
                }
            )
            progress.completed = True
            progress.completed_lectures = max(progress.completed_lectures, total_lectures)
            progress.save()

            Enrollment.objects.filter(student=request.user, course=quiz.course).update(status='COMPLETED')

            Certificate.objects.get_or_create(
                student=request.user,
                course=quiz.course,
                defaults={'certificate_code': str(uuid.uuid4())[:12].upper()}
            )

        # Gamification: Update streak & badge evaluations
        try:
            from apps.users.services_gamification import record_user_activity
            record_user_activity(request.user, 'QUIZ_SUBMISSION')
        except Exception:
            pass

        return Response({
            'id': result.id,
            'score': result.score,
            'passed': result.passed,
            'totalQuestions': total,
            'correctAnswers': correct,
            'submittedAt': result.submitted_at
        }, status=status.HTTP_200_OK)


class QuizStudentResultView(APIView):
    """GET /api/quizzes/result/<course_id>"""
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        result = QuizResult.objects.filter(
            quiz__course_id=course_id,
            student=request.user
        ).order_by('-submitted_at').first()

        if not result:
            return Response({'score': None, 'passed': False, 'message': 'Quiz not taken yet.'}, status=status.HTTP_200_OK)

        return Response({
            'id': result.id,
            'score': result.score,
            'passed': result.passed,
            'submittedAt': result.submitted_at
        })


class QuizManageView(APIView):
    """
    GET/POST /api/quizzes/manage/<course_id>
    For teachers: get or save quiz with correct answers
    """
    permission_classes = [IsAuthenticated, IsTeacher]

    def get(self, request, course_id):
        quiz = Quiz.objects.filter(course_id=course_id).prefetch_related('questions').first()
        if not quiz:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

        questions = [
            {
                'id': q.id,
                'questionText': q.question_text,
                'optionA': q.option_a,
                'optionB': q.option_b,
                'optionC': q.option_c,
                'optionD': q.option_d,
                'correctAnswer': q.correct_answer,
                'questionType': q.question_type,
                'type': 'MULTIPLE_CHOICE',
                'options': [opt for opt in [q.option_a, q.option_b, q.option_c, q.option_d] if opt],
                'correctOptionIndex': max(0, ord(q.correct_answer.upper()) - 65) if q.correct_answer and q.correct_answer.upper() in 'ABCD' else 0,
                'extraData': {},
            }
            for q in quiz.questions.all()
        ]

        return Response({
            'id': quiz.id,
            'title': quiz.title,
            'timeLimit': quiz.time_limit,
            'courseId': quiz.course_id,
            'questions': questions
        })

    def post(self, request, course_id):
        course = get_object_or_404(Course, id=course_id, teacher=request.user)
        title = request.data.get('title', f'{course.title} Quiz')
        time_limit = request.data.get('timeLimit', 30)

        quiz, _ = Quiz.objects.get_or_create(
            course=course,
            defaults={'title': title, 'time_limit': time_limit}
        )
        quiz.title = title
        quiz.time_limit = time_limit
        quiz.save()

        # Update questions
        questions_data = request.data.get('questions', [])
        if questions_data:
            quiz.questions.all().delete()
            for q in questions_data:
                opts = q.get('options') or []
                opt_a = q.get('optionA') or (opts[0] if len(opts) > 0 else '')
                opt_b = q.get('optionB') or (opts[1] if len(opts) > 1 else '')
                opt_c = q.get('optionC') or (opts[2] if len(opts) > 2 else '')
                opt_d = q.get('optionD') or (opts[3] if len(opts) > 3 else '')

                corr = q.get('correctAnswer') or q.get('correct_answer')
                if not corr and q.get('correctOptionIndex') is not None:
                    idx = int(q.get('correctOptionIndex'))
                    corr = chr(65 + idx) if 0 <= idx <= 3 else 'A'
                if not corr:
                    corr = 'A'

                q_type = q.get('questionType') or q.get('question_type')
                if not q_type:
                    t = q.get('type', 'MULTIPLE_CHOICE')
                    q_type = 'TF' if t == 'TRUE_FALSE' else 'MCQ'

                Question.objects.create(
                    quiz=quiz,
                    question_text=q.get('questionText') or q.get('question_text', ''),
                    option_a=opt_a,
                    option_b=opt_b,
                    option_c=opt_c,
                    option_d=opt_d,
                    correct_answer=corr.upper(),
                    question_type=q_type,
                )

        return Response({'message': 'Quiz saved successfully', 'quizId': quiz.id}, status=status.HTTP_200_OK)


class QuizResultsForCourseView(APIView):
    """GET /api/quizzes/results/<course_id>"""
    permission_classes = [IsAuthenticated, IsTeacher]

    def get(self, request, course_id):
        results = QuizResult.objects.filter(
            quiz__course_id=course_id
        ).select_related('student').order_by('-submitted_at')

        data = [
            {
                'id': r.id,
                'studentId': r.student.id,
                'studentName': r.student.name,
                'studentEmail': r.student.email,
                'score': r.score,
                'passed': r.passed,
                'submittedAt': r.submitted_at
            }
            for r in results
        ]
        return Response(data)


class AssignmentUploadView(APIView):
    """POST /api/assignments/upload"""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    ALLOWED_EXTENSIONS = {'.pdf', '.zip', '.rar', '.docx', '.doc', '.txt', '.png', '.jpg', '.jpeg'}
    MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB

    def post(self, request):
        question_id = request.data.get('questionId')
        file_obj = request.FILES.get('file')

        if not file_obj:
            return Response({'error': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)

        # Enforce size limit
        if file_obj.size > self.MAX_FILE_SIZE:
            return Response({'error': 'File size exceeds maximum limit of 15MB.'}, status=status.HTTP_400_BAD_REQUEST)

        # Sanitize filename and validate extension against traversal & malicious payloads
        original_name = os.path.basename(file_obj.name)
        clean_name = get_valid_filename(original_name)
        _, ext = os.path.splitext(clean_name.lower())

        if ext not in self.ALLOWED_EXTENSIONS:
            return Response({'error': f'File extension {ext} is not allowed. Supported: PDF, Word, Archive, Text, Image.'}, status=status.HTTP_400_BAD_REQUEST)

        safe_filename = f"{uuid.uuid4().hex[:12]}_{clean_name}"
        save_dir = os.path.join(settings.MEDIA_ROOT, 'assignments')
        os.makedirs(save_dir, exist_ok=True)
        file_path = os.path.join(save_dir, safe_filename)

        with open(file_path, 'wb+') as dest:
            for chunk in file_obj.chunks():
                dest.write(chunk)

        return Response({
            'message': 'Assignment uploaded successfully',
            'fileName': safe_filename,
            'fileSize': file_obj.size
        }, status=status.HTTP_200_OK)
