from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import Course, Lecture, LectureDiscussion, DiscussionReply, LectureNote
from .serializers_interactive import (
    LectureDiscussionSerializer,
    DiscussionReplySerializer,
    LectureNoteSerializer
)


class CourseDiscussionListCreateView(APIView):
    """
    GET  /api/courses/<course_id>/discussions?lecture=<lecture_id>
    POST /api/courses/<course_id>/discussions
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        lecture_id = request.query_params.get('lecture')

        discussions = LectureDiscussion.objects.filter(course=course).prefetch_related('replies', 'replies__user')
        if lecture_id:
            discussions = discussions.filter(lecture_id=lecture_id)

        serializer = LectureDiscussionSerializer(discussions, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        lecture_id = request.data.get('lectureId') or request.data.get('lecture')
        lecture = None
        if lecture_id:
            lecture = Lecture.objects.filter(id=lecture_id, course=course).first()

        title = request.data.get('title', '').strip()
        content = request.data.get('content', '').strip()

        if not title or not content:
            return Response({'error': 'Title and question content are required.'}, status=status.HTTP_400_BAD_REQUEST)

        discussion = LectureDiscussion.objects.create(
            course=course,
            lecture=lecture,
            user=request.user,
            title=title,
            content=content
        )

        serializer = LectureDiscussionSerializer(discussion, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class DiscussionReplyCreateView(APIView):
    """
    POST /api/courses/discussions/<discussion_id>/replies
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, discussion_id):
        discussion = get_object_or_404(LectureDiscussion, id=discussion_id)
        content = request.data.get('content', '').strip()

        if not content:
            return Response({'error': 'Reply content cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if replier is instructor of the course or admin
        is_instructor = (
            request.user.id == discussion.course.teacher_id or
            request.user.role in ['TEACHER', 'ADMIN']
        )

        reply = DiscussionReply.objects.create(
            discussion=discussion,
            user=request.user,
            content=content,
            is_instructor_answer=is_instructor
        )

        serializer = DiscussionReplySerializer(reply, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class DiscussionToggleResolveView(APIView):
    """
    POST /api/courses/discussions/<discussion_id>/resolve
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, discussion_id):
        discussion = get_object_or_404(LectureDiscussion, id=discussion_id)

        # Allow question author, course teacher, or admin to resolve
        if request.user.id != discussion.user_id and request.user.id != discussion.course.teacher_id and request.user.role != 'ADMIN':
            return Response({'error': 'Only the author or instructor can mark this resolved.'}, status=status.HTTP_403_FORBIDDEN)

        discussion.is_resolved = not discussion.is_resolved
        discussion.save()
        return Response({'resolved': discussion.is_resolved, 'id': discussion.id})


class LectureNoteListCreateView(APIView):
    """
    GET  /api/courses/lectures/<lecture_id>/notes
    POST /api/courses/lectures/<lecture_id>/notes
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, lecture_id):
        lecture = get_object_or_404(Lecture, id=lecture_id)
        notes = LectureNote.objects.filter(student=request.user, lecture=lecture).order_by('timestamp_seconds', 'created_at')
        serializer = LectureNoteSerializer(notes, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, lecture_id):
        lecture = get_object_or_404(Lecture, id=lecture_id)
        content = request.data.get('content', '').strip()
        timestamp = request.data.get('timestampSeconds') or request.data.get('timestamp_seconds') or 0

        try:
            timestamp = int(float(timestamp))
        except (ValueError, TypeError):
            timestamp = 0

        if not content:
            return Response({'error': 'Note content cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

        note = LectureNote.objects.create(
            student=request.user,
            lecture=lecture,
            timestamp_seconds=timestamp,
            content=content
        )
        serializer = LectureNoteSerializer(note)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class LectureNoteDetailView(APIView):
    """
    PUT    /api/courses/notes/<pk>
    DELETE /api/courses/notes/<pk>
    """
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        note = get_object_or_404(LectureNote, id=pk, student=request.user)
        content = request.data.get('content', '').strip()
        if content:
            note.content = content
        if 'timestampSeconds' in request.data:
            try:
                note.timestamp_seconds = int(float(request.data['timestampSeconds']))
            except (ValueError, TypeError):
                pass
        note.save()
        serializer = LectureNoteSerializer(note)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        note = get_object_or_404(LectureNote, id=pk, student=request.user)
        note.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
