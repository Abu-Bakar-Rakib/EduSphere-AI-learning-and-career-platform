from django.db import models


class Course(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    published = models.BooleanField(default=False)
    category = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    teacher = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='courses',
        limit_choices_to={'role': 'TEACHER'}
    )
    lectures_count = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    thumbnail = models.CharField(max_length=500, blank=True, default='')

    class Meta:
        db_table = 'courses'

    def __str__(self):
        return self.title


class Lecture(models.Model):
    title = models.CharField(max_length=255)
    video_url = models.URLField(blank=True, default='')
    duration = models.IntegerField(default=0, help_text='Duration in seconds')
    lecture_order = models.IntegerField(default=0)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lectures')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'lectures'
        ordering = ['lecture_order']

    def __str__(self):
        return f'{self.course.title} - {self.title}'


class Enrollment(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
    ]

    student = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='enrollments',
        limit_choices_to={'role': 'STUDENT'}
    )
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrollments')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='ACTIVE')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'enrollments'
        unique_together = ('student', 'course')

    def __str__(self):
        return f'{self.student.name} -> {self.course.title}'


class CourseProgress(models.Model):
    student = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='course_progresses',
        limit_choices_to={'role': 'STUDENT'}
    )
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='progresses')
    completed_lectures = models.IntegerField(default=0)
    total_lectures = models.IntegerField(default=0)
    completed = models.BooleanField(default=False)

    class Meta:
        db_table = 'course_progresses'
        unique_together = ('student', 'course')

    def __str__(self):
        return f'{self.student.name} - {self.course.title}: {self.completed_lectures}/{self.total_lectures}'


class CompletedLecture(models.Model):
    student = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='completed_lectures',
        limit_choices_to={'role': 'STUDENT'}
    )
    lecture = models.ForeignKey(Lecture, on_delete=models.CASCADE, related_name='completions')
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'completed_lectures'
        unique_together = ('student', 'lecture')

    def __str__(self):
        return f'{self.student.name} completed {self.lecture.title}'


class LectureDiscussion(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='discussions')
    lecture = models.ForeignKey(Lecture, on_delete=models.CASCADE, related_name='discussions', null=True, blank=True)
    user = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='course_discussions')
    title = models.CharField(max_length=255)
    content = models.TextField()
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'lecture_discussions'
        ordering = ['-created_at']

    def __str__(self):
        return f'Q: {self.title} by {self.user.name}'


class DiscussionReply(models.Model):
    discussion = models.ForeignKey(LectureDiscussion, on_delete=models.CASCADE, related_name='replies')
    user = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='discussion_replies')
    content = models.TextField()
    is_instructor_answer = models.BooleanField(default=False)
    upvotes = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'discussion_replies'
        ordering = ['created_at']

    def __str__(self):
        return f'Reply by {self.user.name} on {self.discussion.id}'


class LectureNote(models.Model):
    student = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='lecture_notes')
    lecture = models.ForeignKey(Lecture, on_delete=models.CASCADE, related_name='notes')
    timestamp_seconds = models.IntegerField(default=0)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'lecture_notes'
        ordering = ['timestamp_seconds', 'created_at']

    def __str__(self):
        return f'Note at {self.timestamp_seconds}s by {self.student.name}'

