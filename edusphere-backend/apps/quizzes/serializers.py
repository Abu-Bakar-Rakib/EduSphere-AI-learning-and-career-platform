from rest_framework import serializers
from .models import Quiz, Question, QuizResult


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = [
            'id', 'quiz', 'question_text',
            'option_a', 'option_b', 'option_c', 'option_d',
            'correct_answer', 'question_type'
        ]
        read_only_fields = ['id']
        extra_kwargs = {
            'correct_answer': {'write_only': True}  # Hide answers from students
        }


class QuestionReadSerializer(serializers.ModelSerializer):
    """For students — no correct_answer exposed."""
    class Meta:
        model = Question
        fields = [
            'id', 'question_text',
            'option_a', 'option_b', 'option_c', 'option_d',
            'question_type'
        ]


class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionReadSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'course', 'title', 'time_limit', 'questions']
        read_only_fields = ['id']


class QuizTeacherSerializer(serializers.ModelSerializer):
    """Full serializer for teacher with correct answers."""
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'course', 'title', 'time_limit', 'questions']
        read_only_fields = ['id']


class AnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    answer = serializers.CharField(max_length=1)  # a, b, c, or d


class QuizSubmissionSerializer(serializers.Serializer):
    answers = AnswerSerializer(many=True)


class QuizResultSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    student_name = serializers.CharField(source='student.name', read_only=True)

    class Meta:
        model = QuizResult
        fields = ['id', 'student', 'student_name', 'quiz', 'quiz_title', 'score', 'passed', 'submitted_at']
        read_only_fields = ['id', 'student', 'score', 'passed', 'submitted_at']
