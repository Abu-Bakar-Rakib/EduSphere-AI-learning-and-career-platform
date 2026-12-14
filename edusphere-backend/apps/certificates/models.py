from django.db import models


class Certificate(models.Model):
    student = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='certificates',
        limit_choices_to={'role': 'STUDENT'}
    )
    course = models.ForeignKey(
        'courses.Course',
        on_delete=models.CASCADE,
        related_name='certificates'
    )
    certificate_code = models.CharField(max_length=50, unique=True)
    certificate_file = models.FileField(upload_to='certificates/', blank=True, null=True)
    issued_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'certificates'
        unique_together = ('student', 'course')
        ordering = ['-issued_at']

    def __str__(self):
        return f'Cert #{self.certificate_code} - {self.student.name} ({self.course.title})'
