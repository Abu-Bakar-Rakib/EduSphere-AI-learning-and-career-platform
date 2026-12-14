from django.db import models


class Quiz(models.Model):
    course = models.OneToOneField('courses.Course', on_delete=models.CASCADE, related_name='quiz')
    title = models.CharField(max_length=255)
    time_limit = models.IntegerField(default=30, help_text='Time limit in minutes')

    class Meta:
        db_table = 'quizzes'

    def __str__(self):
        return f'Quiz: {self.title}'


class Question(models.Model):
    QUESTION_TYPE_CHOICES = [
        ('MCQ', 'Multiple Choice'),
        ('TF', 'True/False'),
    ]

    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    option_a = models.CharField(max_length=255)
    option_b = models.CharField(max_length=255)
    option_c = models.CharField(max_length=255, blank=True, default='')
    option_d = models.CharField(max_length=255, blank=True, default='')
    correct_answer = models.CharField(max_length=1, help_text='A, B, C or D')
    question_type = models.CharField(max_length=5, choices=QUESTION_TYPE_CHOICES, default='MCQ')

    class Meta:
        db_table = 'questions'

    def __str__(self):
        return f'Q: {self.question_text[:50]}'


class QuizResult(models.Model):
    student = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='quiz_results',
        limit_choices_to={'role': 'STUDENT'}
    )
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='results')
    score = models.FloatField(default=0.0)
    passed = models.BooleanField(default=False)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'quiz_results'

    def __str__(self):
        return f'{self.student.name} - {self.quiz.title}: {self.score}'
