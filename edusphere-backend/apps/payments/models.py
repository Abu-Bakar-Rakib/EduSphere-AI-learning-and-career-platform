from django.db import models


class Payment(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
    ]

    student = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='payments',
        limit_choices_to={'role': 'STUDENT'}
    )
    course = models.ForeignKey(
        'courses.Course',
        on_delete=models.CASCADE,
        related_name='payments'
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    payment_method = models.CharField(max_length=50, default='CREDIT_CARD')
    transaction_id = models.CharField(max_length=100, blank=True, default='')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='COMPLETED')
    payment_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'payments'
        ordering = ['-payment_date']

    def __str__(self):
        return f'{self.student.name} - ${self.amount} for {self.course.title}'


class WithdrawalRequest(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    ]

    teacher = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='withdrawals',
        limit_choices_to={'role': 'TEACHER'}
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    bank_account = models.CharField(max_length=100, blank=True, default='')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='PENDING')
    transaction_id = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'withdrawal_requests'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.teacher.name} - ${self.amount} ({self.status})'


class Coupon(models.Model):
    code = models.CharField(max_length=50, unique=True)
    discount_percent = models.IntegerField(default=0, help_text='Percentage discount (e.g. 20 for 20%)')
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text='Fixed discount amount')
    is_active = models.BooleanField(default=True)
    max_uses = models.IntegerField(default=100)
    times_used = models.IntegerField(default=0)
    valid_until = models.DateTimeField(null=True, blank=True)
    course = models.ForeignKey(
        'courses.Course',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='coupons',
        help_text='If null, coupon applies to any course'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'coupons'
        ordering = ['-created_at']

    def __str__(self):
        desc = f"{self.discount_percent}%" if self.discount_percent > 0 else f"${self.discount_amount}"
        return f'Coupon {self.code} ({desc} off)'
