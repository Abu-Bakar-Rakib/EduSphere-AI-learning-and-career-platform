from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
from .models import Review
from apps.courses.models import Course, Enrollment


class CourseReviewListView(APIView):
    """GET /api/reviews/course/<course_id>"""
    permission_classes = [AllowAny]

    def get(self, request, course_id):
        reviews = Review.objects.filter(course_id=course_id).select_related('student').order_by('-created_at')
        data = [
            {
                'id': r.id,
                'studentId': r.student.id,
                'studentName': r.student.name,
                'courseId': r.course_id,
                'rating': r.rating,
                'comment': r.comment,
                'createdAt': r.created_at.isoformat(),
            }
            for r in reviews
        ]
        return Response(data)


class CreateReviewView(APIView):
    """POST /api/reviews"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        course_id = request.data.get('courseId') or request.data.get('course')
        rating = int(request.data.get('rating', 5))
        comment = request.data.get('comment', '').strip()

        if not course_id:
            return Response({'error': 'courseId is required.'}, status=status.HTTP_400_BAD_REQUEST)

        course = get_object_or_404(Course, id=course_id)
        student = request.user

        review, _ = Review.objects.update_or_create(
            student=student,
            course=course,
            defaults={'rating': rating, 'comment': comment}
        )

        return Response({
            'id': review.id,
            'studentId': student.id,
            'studentName': student.name,
            'courseId': course.id,
            'rating': review.rating,
            'comment': review.comment,
            'createdAt': review.created_at.isoformat(),
        }, status=status.HTTP_201_CREATED)


class DeleteReviewView(APIView):
    """DELETE /api/reviews/<pk>"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        review = get_object_or_404(Review, id=pk)
        if review.student != request.user and request.user.role != 'ADMIN':
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        review.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
