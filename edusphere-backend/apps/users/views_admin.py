import csv
from io import StringIO
from datetime import datetime
from django.db.models import Sum, Q, Count
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .permissions import IsAdmin
from .models import User, TeacherProfile, StudentProfile, AdminProfile
from apps.courses.models import Course, Lecture, Enrollment
from apps.payments.models import Payment, WithdrawalRequest


PAGE_SIZE = 10


def paginate_queryset(queryset, page_num, size=PAGE_SIZE):
    total = queryset.count()
    total_pages = (total + size - 1) // size if total > 0 else 0
    start = page_num * size
    end = start + size
    items = queryset[start:end]
    return items, total_pages, total


class AdminDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        total_students = User.objects.filter(role='STUDENT').count()
        total_teachers = User.objects.filter(role='TEACHER').count()
        total_courses = Course.objects.count()
        total_revenue_val = Payment.objects.filter(status='COMPLETED').aggregate(Sum('amount'))['amount__sum'] or 0

        return Response({
            'totalStudents': total_students,
            'totalTeachers': total_teachers,
            'totalCourses': total_courses,
            'totalRevenue': float(total_revenue_val),
        })


# ================= TEACHERS =================
class AdminTeacherListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        page = int(request.query_params.get('page', 0))
        search = request.query_params.get('search', '').strip()

        qs = User.objects.filter(role='TEACHER').order_by('-created_at')
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(email__icontains=search))

        items, total_pages, total = paginate_queryset(qs, page)
        content = []
        for t in items:
            profile = getattr(t, 'teacher_profile', None)
            content.append({
                'id': t.id,
                'name': t.name,
                'email': t.email,
                'bio': profile.bio if profile else '',
                'enabled': t.is_active,
                'balance': float(t.balance),
                'totalEarnings': float(t.total_earnings),
            })

        return Response({
            'content': content,
            'totalPages': total_pages,
            'totalElements': total,
            'number': page,
            'size': PAGE_SIZE
        })


class AdminTeacherDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request, pk):
        teacher = User.objects.filter(id=pk, role='TEACHER').first()
        if not teacher:
            return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
        profile = getattr(teacher, 'teacher_profile', None)
        return Response({
            'id': teacher.id,
            'name': teacher.name,
            'email': teacher.email,
            'bio': profile.bio if profile else '',
            'enabled': teacher.is_active,
            'balance': float(teacher.balance),
            'totalEarnings': float(teacher.total_earnings),
        })

    def put(self, request, pk):
        teacher = User.objects.filter(id=pk, role='TEACHER').first()
        if not teacher:
            return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
        name = request.data.get('name')
        if name:
            teacher.name = name
            teacher.save()
        return Response({'message': 'Teacher updated.'})

    def delete(self, request, pk):
        teacher = User.objects.filter(id=pk, role='TEACHER').first()
        if not teacher:
            return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
        teacher.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminTeacherToggleView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, pk):
        teacher = User.objects.filter(id=pk, role='TEACHER').first()
        if not teacher:
            return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
        teacher.is_active = not teacher.is_active
        teacher.save()
        return Response({'enabled': teacher.is_active})


# ================= STUDENTS =================
class AdminStudentListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        page = int(request.query_params.get('page', 0))
        search = request.query_params.get('search', '').strip()

        qs = User.objects.filter(role='STUDENT').order_by('-created_at')
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(email__icontains=search))

        items, total_pages, total = paginate_queryset(qs, page)
        content = [
            {
                'id': s.id,
                'name': s.name,
                'email': s.email,
                'enabled': s.is_active,
                'createdAt': s.created_at.isoformat(),
            }
            for s in items
        ]

        return Response({
            'content': content,
            'totalPages': total_pages,
            'totalElements': total,
            'number': page,
            'size': PAGE_SIZE
        })


class AdminStudentDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def delete(self, request, pk):
        student = User.objects.filter(id=pk, role='STUDENT').first()
        if not student:
            return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
        student.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminStudentToggleView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, pk):
        student = User.objects.filter(id=pk, role='STUDENT').first()
        if not student:
            return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
        student.is_active = not student.is_active
        student.save()
        return Response({'enabled': student.is_active})


# ================= COURSES =================
class AdminCourseListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        page = int(request.query_params.get('page', 0))
        search = request.query_params.get('search', '').strip()

        qs = Course.objects.select_related('teacher').order_by('-created_at')
        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(category__icontains=search))

        items, total_pages, total = paginate_queryset(qs, page)
        content = [
            {
                'courseId': c.id,
                'id': c.id,
                'title': c.title,
                'category': c.category,
                'price': float(c.price),
                'published': c.published,
                'enabled': c.is_active,
                'teacherName': c.teacher.name if c.teacher else 'Unknown',
                'lecturesCount': c.lectures_count,
            }
            for c in items
        ]

        return Response({
            'content': content,
            'totalPages': total_pages,
            'totalElements': total,
            'number': page,
            'size': PAGE_SIZE
        })


class AdminCourseDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request, pk):
        course = Course.objects.filter(id=pk).select_related('teacher').first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response({
            'courseId': course.id,
            'id': course.id,
            'title': course.title,
            'category': course.category,
            'price': float(course.price),
            'published': course.published,
            'enabled': course.is_active,
            'teacherName': course.teacher.name if course.teacher else 'Unknown',
        })

    def delete(self, request, pk):
        course = Course.objects.filter(id=pk).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        course.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminCourseToggleView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, pk):
        course = Course.objects.filter(id=pk).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        course.is_active = not course.is_active
        course.save()
        return Response({'enabled': course.is_active})


class AdminCoursePublishView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, pk):
        course = Course.objects.filter(id=pk).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        course.published = not course.published
        course.save()
        return Response({'published': course.published})


# ================= REPORTS =================
class AdminReportsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        month = request.query_params.get('month', datetime.now().strftime('%Y-%m'))
        payments = Payment.objects.filter(status='COMPLETED')
        total_rev = payments.aggregate(Sum('amount'))['amount__sum'] or 0

        return Response({
            'month': month,
            'totalRevenue': float(total_rev),
            'enrollmentsCount': Enrollment.objects.count(),
            'activeCourses': Course.objects.filter(published=True).count(),
        })


class AdminAuditLogsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        # Return empty list or basic logs
        return Response([])


class AdminAuditLogsCsvView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="audit_logs.csv"'
        writer = csv.writer(response)
        writer.writerow(['Action', 'Timestamp', 'User', 'Details'])
        return response


class AdminRevenueCsvView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        month = request.query_params.get('month', '')
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="revenue_{month or "all"}.csv"'
        writer = csv.writer(response)
        writer.writerow(['Payment ID', 'Student', 'Course', 'Amount', 'Date', 'Status'])
        payments = Payment.objects.select_related('student', 'course').all()
        for p in payments:
            writer.writerow([p.id, p.student.name, p.course.title, str(p.amount), p.payment_date.isoformat(), p.status])
        return response


# ================= ADMIN PROFILE =================
class AdminProfileView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        profile, _ = AdminProfile.objects.get_or_create(user=request.user)
        return Response({
            'id': request.user.id,
            'name': request.user.name,
            'email': request.user.email,
        })

    def post(self, request):
        name = request.data.get('name')
        if name:
            request.user.name = name
            request.user.save()
        return Response({
            'id': request.user.id,
            'name': request.user.name,
            'email': request.user.email,
        })
