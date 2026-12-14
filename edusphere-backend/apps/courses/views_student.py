from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from django.shortcuts import get_object_or_404
from apps.users.permissions import IsStudent
from .models import Course, Lecture, Enrollment, CourseProgress, CompletedLecture
from apps.users.models import Wishlist
from .serializers import EnrollmentSerializer, CourseProgressSerializer, CompletedLectureSerializer, LectureSerializer, CourseSerializer
from apps.payments.models import Payment


# ================= ENROLLMENT =================
class EnrollmentStatusView(APIView):
    """GET /api/student/enrollments/<course_id>/status"""
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        enrollment = Enrollment.objects.filter(
            student=request.user, course_id=course_id
        ).first()
        if enrollment:
            course = Course.objects.filter(id=course_id).first()
            if course and course.price == 0 and enrollment.status != 'ACTIVE':
                enrollment.status = 'ACTIVE'
                enrollment.save()
                total = course.lectures.count()
                CourseProgress.objects.get_or_create(
                    student=request.user,
                    course=course,
                    defaults={'total_lectures': total, 'completed_lectures': 0, 'completed': False}
                )

            is_active = (enrollment.status == 'ACTIVE')
            if is_active:
                progress_rec = CourseProgress.objects.filter(student=request.user, course_id=course_id).first()
                prog_val = 0
                if progress_rec and progress_rec.total_lectures > 0:
                    prog_val = round((progress_rec.completed_lectures / progress_rec.total_lectures) * 100)

                completed_ids = list(CompletedLecture.objects.filter(
                    student=request.user, lecture__course_id=course_id
                ).values_list('lecture_id', flat=True))
                next_lec = Lecture.objects.filter(course_id=course_id).exclude(id__in=completed_ids).order_by('lecture_order').first()
                if not next_lec:
                    next_lec = Lecture.objects.filter(course_id=course_id).order_by('lecture_order').first()

                return Response({
                    'enrolled': True,
                    'status': enrollment.status,
                    'enrolledAt': enrollment.enrolled_at,
                    'progress': prog_val,
                    'resumeLectureId': next_lec.id if next_lec else None,
                    'completedLectureIds': completed_ids,
                })
        return Response({'enrolled': False, 'status': None, 'progress': 0, 'resumeLectureId': None, 'completedLectureIds': []})


class EnrollCourseView(APIView):
    """
    POST /api/student/enrollments/<course_id>
    or POST /api/student/enroll
    """
    permission_classes = [IsAuthenticated, IsStudent]

    @transaction.atomic
    def post(self, request, course_id=None):
        c_id = course_id or request.data.get('course_id') or request.data.get('courseId')
        if not c_id:
            return Response({'error': 'course_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        course = get_object_or_404(Course, id=c_id)
        student = request.user
        is_free = (course.price == 0)

        enrollment, created = Enrollment.objects.get_or_create(
            student=student,
            course=course,
            defaults={'status': 'ACTIVE' if is_free else 'PENDING'}
        )
        if is_free:
            if enrollment.status != 'ACTIVE':
                enrollment.status = 'ACTIVE'
                enrollment.save()
            total = course.lectures.count()
            CourseProgress.objects.get_or_create(
                student=student,
                course=course,
                defaults={'total_lectures': total, 'completed_lectures': 0, 'completed': False}
            )

        return Response({
            'id': enrollment.id,
            'courseId': course.id,
            'status': enrollment.status,
            'isFree': is_free,
            'message': 'Successfully enrolled in free course.' if is_free else 'Enrollment initiated.'
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @transaction.atomic
    def delete(self, request, course_id=None):
        c_id = course_id or request.data.get('course_id') or request.data.get('courseId')
        if not c_id:
            return Response({'error': 'course_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        enrollment = Enrollment.objects.filter(student=request.user, course_id=c_id).first()
        if not enrollment:
            return Response({'error': 'You are not enrolled in this course.'}, status=status.HTTP_404_NOT_FOUND)

        enrollment.delete()
        CourseProgress.objects.filter(student=request.user, course_id=c_id).delete()
        CompletedLecture.objects.filter(student=request.user, lecture__course_id=c_id).delete()

        return Response({
            'message': 'Successfully unenrolled from course.',
            'courseId': int(c_id)
        }, status=status.HTTP_200_OK)


class UnenrollCourseView(APIView):
    """
    POST/DELETE /api/student/enrollments/<course_id>/unenroll
    """
    permission_classes = [IsAuthenticated, IsStudent]

    @transaction.atomic
    def post(self, request, course_id):
        return self._unenroll(request, course_id)

    @transaction.atomic
    def delete(self, request, course_id):
        return self._unenroll(request, course_id)

    def _unenroll(self, request, course_id):
        enrollment = Enrollment.objects.filter(student=request.user, course_id=course_id).first()
        if not enrollment:
            return Response({'error': 'You are not enrolled in this course.'}, status=status.HTTP_404_NOT_FOUND)

        enrollment.delete()
        CourseProgress.objects.filter(student=request.user, course_id=course_id).delete()
        CompletedLecture.objects.filter(student=request.user, lecture__course_id=course_id).delete()

        return Response({
            'message': 'Successfully unenrolled from course.',
            'courseId': int(course_id)
        }, status=status.HTTP_200_OK)


class ConfirmPaymentView(APIView):
    """
    POST /api/student/enrollments/<course_id>/confirm
    """
    permission_classes = [IsAuthenticated, IsStudent]

    @transaction.atomic
    def post(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        student = request.user

        # Create Payment
        payment_method = request.data.get('paymentMethod', 'CARD')
        tx_id = request.data.get('transactionId', f'tx_{course_id}_{student.id}')
        payment = Payment.objects.create(
            student=student,
            course=course,
            amount=course.price,
            payment_method=payment_method,
            transaction_id=tx_id,
            status='COMPLETED'
        )

        # Update teacher earnings
        if course.teacher:
            course.teacher.balance += course.price
            course.teacher.total_earnings += course.price
            course.teacher.save()

        # Update or create enrollment
        enrollment, _ = Enrollment.objects.get_or_create(
            student=student,
            course=course,
            defaults={'status': 'ACTIVE'}
        )
        enrollment.status = 'ACTIVE'
        enrollment.save()

        # Initialize progress
        total = course.lectures.count()
        CourseProgress.objects.get_or_create(
            student=student,
            course=course,
            defaults={'total_lectures': total, 'completed_lectures': 0, 'completed': False}
        )

        return Response({
            'message': 'Payment confirmed and enrollment activated.',
            'enrollmentId': enrollment.id,
            'paymentId': payment.id
        }, status=status.HTTP_200_OK)


class MyEnrollmentsView(APIView):
    """GET /api/student/enrollments"""
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        enrollments = Enrollment.objects.filter(student=request.user).select_related('course', 'course__teacher')
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response(serializer.data)


# ================= PROGRESS & LECTURES =================
class CourseProgressDetailView(APIView):
    """GET /api/student/course/progress/<course_id>"""
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        total_lectures = course.lectures.count()

        completed_lectures = list(
            CompletedLecture.objects.filter(
                student=request.user,
                lecture__course_id=course_id
            ).values_list('lecture_id', flat=True)
        )

        progress, _ = CourseProgress.objects.get_or_create(
            student=request.user,
            course=course,
            defaults={
                'total_lectures': total_lectures,
                'completed_lectures': len(completed_lectures),
                'completed': len(completed_lectures) >= total_lectures if total_lectures > 0 else False
            }
        )

        progress.completed_lectures = len(completed_lectures)
        progress.total_lectures = total_lectures
        progress.completed = len(completed_lectures) >= total_lectures if total_lectures > 0 else False
        progress.save()

        percentage = round((len(completed_lectures) / total_lectures * 100), 1) if total_lectures > 0 else 0

        return Response({
            'courseId': course.id,
            'completedLectures': len(completed_lectures),
            'totalLectures': total_lectures,
            'percentage': percentage,
            'progressPercentage': percentage,
            'completed': progress.completed,
            'completedLectureIds': completed_lectures,
            'completed_lecture_ids': completed_lectures
        })


class ResumeCourseView(APIView):
    """GET /api/student/course/<course_id>/resume"""
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, course_id):
        completed_ids = CompletedLecture.objects.filter(
            student=request.user, lecture__course_id=course_id
        ).values_list('lecture_id', flat=True)

        next_lecture = Lecture.objects.filter(
            course_id=course_id
        ).exclude(id__in=completed_ids).order_by('lecture_order').first()

        if not next_lecture:
            next_lecture = Lecture.objects.filter(course_id=course_id).order_by('lecture_order').first()

        if next_lecture:
            return Response(LectureSerializer(next_lecture).data)
        return Response({'message': 'No lectures available.'}, status=status.HTTP_404_NOT_FOUND)


class CompleteLectureView(APIView):
    """
    POST /api/student/course/lecture/<lecture_id>/complete
    """
    permission_classes = [IsAuthenticated, IsStudent]

    @transaction.atomic
    def post(self, request, lecture_id):
        lecture = get_object_or_404(Lecture, id=lecture_id)
        student = request.user
        course = lecture.course

        CompletedLecture.objects.get_or_create(student=student, lecture=lecture)

        completed_count = CompletedLecture.objects.filter(
            student=student, lecture__course=course
        ).count()
        total = course.lectures.count()

        progress, _ = CourseProgress.objects.get_or_create(
            student=student,
            course=course,
            defaults={'total_lectures': total, 'completed_lectures': completed_count}
        )
        progress.completed_lectures = completed_count
        progress.total_lectures = total
        progress.completed = (completed_count >= total) if total > 0 else False
        progress.save()

        # Gamification: Update learning streak & check badge unlocks
        try:
            from apps.users.services_gamification import record_user_activity
            record_user_activity(student, 'LECTURE_COMPLETION')
        except Exception:
            pass

        return Response({
            'message': 'Lecture marked as completed.',
            'completedLectures': completed_count,
            'totalLectures': total,
            'completed': progress.completed
        })


class StudentLectureDetailView(APIView):
    """GET /api/student/lectures/<lecture_id>"""
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, lecture_id):
        lecture = get_object_or_404(Lecture, id=lecture_id)
        return Response(LectureSerializer(lecture).data)


class CompletedCoursesView(APIView):
    """GET /api/student/course/completed or /api/student/courses/completed"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from apps.quizzes.models import QuizResult

        completed_progress = CourseProgress.objects.filter(
            student=request.user, completed=True
        ).select_related('course')
        
        progress_course_ids = set(p.course_id for p in completed_progress)
        
        quiz_passed_course_ids = set(QuizResult.objects.filter(
            student=request.user, passed=True
        ).values_list('quiz__course_id', flat=True))
        
        all_completed_ids = progress_course_ids.union(quiz_passed_course_ids)
        
        courses = Course.objects.filter(id__in=all_completed_ids)
        from apps.certificates.models import Certificate
        data = []
        for c in courses:
            p = CourseProgress.objects.filter(student=request.user, course=c).first()
            completed_str = p.updated_at.strftime('%b %d, %Y') if (p and hasattr(p, 'updated_at') and p.updated_at) else 'Recently'
            cert = Certificate.objects.filter(student=request.user, course=c).first()
            data.append({
                'id': c.id,
                'courseId': c.id,
                'title': c.title,
                'courseTitle': c.title,
                'description': c.description,
                'thumbnail': (c.thumbnail.url if hasattr(c.thumbnail, 'url') else str(c.thumbnail)) if c.thumbnail else None,
                'thumbnailUrl': (c.thumbnail.url if hasattr(c.thumbnail, 'url') else str(c.thumbnail)) if c.thumbnail else None,
                'progress': 100,
                'completedAt': completed_str,
                'certificateCode': cert.certificate_code if cert else None,
            })
        return Response(data)


# ================= WISHLIST =================
class WishlistView(APIView):
    """
    GET /api/wishlist
    POST /api/wishlist/toggle/<course_id>
    GET /api/wishlist/check/<course_id>
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        items = Wishlist.objects.filter(user=request.user).select_related('course', 'course__teacher')
        courses = [item.course for item in items]
        serializer = CourseSerializer(courses, many=True, context={'request': request})
        return Response(serializer.data)


class WishlistToggleView(APIView):
    """POST /api/wishlist/toggle/<course_id>"""
    permission_classes = [IsAuthenticated]

    def post(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        item = Wishlist.objects.filter(user=request.user, course=course).first()
        if item:
            item.delete()
            return Response({'wishlisted': False, 'message': 'Removed from wishlist'})
        else:
            Wishlist.objects.create(user=request.user, course=course)
            return Response({'wishlisted': True, 'message': 'Added to wishlist'})


class WishlistCheckView(APIView):
    """GET /api/wishlist/check/<course_id>"""
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        exists = Wishlist.objects.filter(user=request.user, course_id=course_id).exists()
        return Response({'inWishlist': exists, 'wishlisted': exists})
