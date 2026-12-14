from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Sum
from apps.users.permissions import IsTeacher
from .models import Course, Lecture, Enrollment
from .serializers import CourseSerializer, CourseListSerializer, LectureSerializer
from apps.payments.models import Payment, WithdrawalRequest


class TeacherCourseListMyView(APIView):
    """GET /api/teacher/courses/my"""
    permission_classes = [IsAuthenticated, IsTeacher]

    def get(self, request):
        courses = Course.objects.filter(teacher=request.user).order_by('-created_at')
        serializer = CourseSerializer(courses, many=True, context={'request': request})
        return Response(serializer.data)


class TeacherCourseCreateView(APIView):
    """POST /api/teacher/courses"""
    permission_classes = [IsAuthenticated, IsTeacher]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        data = request.data.copy()
        serializer = CourseSerializer(data=data, context={'request': request})
        if serializer.is_valid():
            course = serializer.save(teacher=request.user)
            return Response(CourseSerializer(course, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TeacherCourseDetailView(APIView):
    """GET/PUT/DELETE /api/teacher/courses/<pk>"""
    permission_classes = [IsAuthenticated, IsTeacher]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request, pk):
        course = Course.objects.filter(id=pk, teacher=request.user).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(CourseSerializer(course, context={'request': request}).data)

    def put(self, request, pk):
        course = Course.objects.filter(id=pk, teacher=request.user).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = CourseSerializer(course, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        course = Course.objects.filter(id=pk, teacher=request.user).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        course.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherCoursePublishView(APIView):
    """PUT /api/teacher/courses/<pk>/publish"""
    permission_classes = [IsAuthenticated, IsTeacher]

    def put(self, request, pk):
        course = Course.objects.filter(id=pk, teacher=request.user).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        course.published = True
        course.save()
        return Response({'message': 'Course published successfully', 'published': True})


class TeacherCourseUnpublishView(APIView):
    """PUT /api/teacher/courses/<pk>/unpublish"""
    permission_classes = [IsAuthenticated, IsTeacher]

    def put(self, request, pk):
        course = Course.objects.filter(id=pk, teacher=request.user).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
        course.published = False
        course.save()
        return Response({'message': 'Course unpublished successfully', 'published': False})


class TeacherLectureListCreateView(APIView):
    """GET/POST /api/teacher/courses/<course_id>/lectures"""
    permission_classes = [IsAuthenticated, IsTeacher]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request, course_id):
        lectures = Lecture.objects.filter(course_id=course_id, course__teacher=request.user).order_by('lecture_order')
        serializer = LectureSerializer(lectures, many=True)
        return Response(serializer.data)

    def post(self, request, course_id):
        course = Course.objects.filter(id=course_id, teacher=request.user).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data.copy()
        data['course'] = course.id
        serializer = LectureSerializer(data=data)
        if serializer.is_valid():
            lecture = serializer.save(course=course)
            course.lectures_count = course.lectures.count()
            course.save(update_fields=['lectures_count'])
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TeacherLectureDetailView(APIView):
    """PUT/DELETE /api/teacher/lectures/<pk>"""
    permission_classes = [IsAuthenticated, IsTeacher]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def put(self, request, pk):
        lecture = Lecture.objects.filter(id=pk, course__teacher=request.user).first()
        if not lecture:
            return Response({'error': 'Lecture not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = LectureSerializer(lecture, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        lecture = Lecture.objects.filter(id=pk, course__teacher=request.user).first()
        if not lecture:
            return Response({'error': 'Lecture not found'}, status=status.HTTP_404_NOT_FOUND)
        course = lecture.course
        lecture.delete()
        course.lectures_count = course.lectures.count()
        course.save(update_fields=['lectures_count'])
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherLectureReorderView(APIView):
    """PUT /api/teacher/courses/<course_id>/lectures/reorder"""
    permission_classes = [IsAuthenticated, IsTeacher]

    def put(self, request, course_id):
        lecture_ids = request.data.get('lectureIds', [])
        for order, l_id in enumerate(lecture_ids):
            Lecture.objects.filter(id=l_id, course_id=course_id, course__teacher=request.user).update(lecture_order=order)
        return Response({'message': 'Lectures reordered successfully'})


class TeacherDashboardView(APIView):
    """GET /api/teacher/dashboard"""
    permission_classes = [IsAuthenticated, IsTeacher]

    def get(self, request):
        teacher = request.user
        courses_qs = Course.objects.filter(teacher=teacher)
        total_courses = courses_qs.count()
        published_courses = courses_qs.filter(published=True).count()
        draft_courses = total_courses - published_courses

        total_students = Enrollment.objects.filter(
            course__teacher=teacher, status='ACTIVE'
        ).values('student').distinct().count()

        total_lectures = Lecture.objects.filter(course__teacher=teacher).count()

        payments = Payment.objects.filter(course__teacher=teacher, status='COMPLETED')
        total_earnings = payments.aggregate(total=Sum('amount'))['total'] or 0

        # Review stats
        from apps.reviews.models import Review
        from django.db.models import Avg
        avg_rating = Review.objects.filter(course__teacher=teacher).aggregate(Avg('rating'))['rating__avg']
        avg_rating = round(avg_rating, 1) if avg_rating else 4.9
        total_reviews = Review.objects.filter(course__teacher=teacher).count()

        # Recent courses
        recent_courses = []
        for c in courses_qs.order_by('-created_at')[:6]:
            enrolled_count = Enrollment.objects.filter(course=c, status='ACTIVE').count()
            thumb_val = (c.thumbnail.url if hasattr(c.thumbnail, 'url') else str(c.thumbnail)) if c.thumbnail else None
            recent_courses.append({
                'id': c.id,
                'courseId': c.id,
                'title': c.title,
                'category': c.category,
                'price': float(c.price),
                'published': c.published,
                'lecturesCount': c.lectures.count(),
                'studentsCount': enrolled_count,
                'thumbnail': thumb_val,
                'thumbnailUrl': thumb_val,
                'createdAt': c.created_at.strftime('%b %d, %Y'),
            })

        return Response({
            'totalCourses': total_courses,
            'publishedCourses': published_courses,
            'draftCourses': draft_courses,
            'totalStudents': total_students,
            'totalLectures': total_lectures,
            'totalEarnings': float(total_earnings),
            'balance': float(teacher.balance),
            'averageRating': avg_rating,
            'totalReviews': total_reviews,
            'recentCourses': recent_courses,
            'enrolled_students': total_students,
            'total_courses': total_courses,
            'total_revenue': float(total_earnings),
        })
