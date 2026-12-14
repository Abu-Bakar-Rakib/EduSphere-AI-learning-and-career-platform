from rest_framework import serializers
from .models import LectureDiscussion, DiscussionReply, LectureNote


class DiscussionReplySerializer(serializers.ModelSerializer):
    replyId = serializers.IntegerField(source='id', read_only=True)
    userName = serializers.CharField(source='user.name', read_only=True)
    userRole = serializers.CharField(source='user.role', read_only=True)
    userAvatar = serializers.SerializerMethodField()
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    isInstructor = serializers.BooleanField(source='is_instructor_answer', read_only=True)

    class Meta:
        model = DiscussionReply
        fields = [
            'id', 'replyId', 'discussion', 'user', 'userName', 'userRole',
            'userAvatar', 'content', 'is_instructor_answer', 'isInstructor',
            'upvotes', 'created_at', 'createdAt'
        ]
        read_only_fields = ['id', 'replyId', 'user', 'is_instructor_answer', 'created_at', 'createdAt']

    def get_userAvatar(self, obj):
        user = obj.user
        if hasattr(user, 'student_profile') and user.student_profile and user.student_profile.avatar:
            request = self.context.get('request')
            return request.build_absolute_uri(user.student_profile.avatar.url) if request else user.student_profile.avatar.url
        if hasattr(user, 'teacher_profile') and user.teacher_profile and user.teacher_profile.avatar:
            request = self.context.get('request')
            return request.build_absolute_uri(user.teacher_profile.avatar.url) if request else user.teacher_profile.avatar.url
        return None


class LectureDiscussionSerializer(serializers.ModelSerializer):
    discussionId = serializers.IntegerField(source='id', read_only=True)
    userName = serializers.CharField(source='user.name', read_only=True)
    userRole = serializers.CharField(source='user.role', read_only=True)
    userAvatar = serializers.SerializerMethodField()
    lectureTitle = serializers.CharField(source='lecture.title', read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    replies = DiscussionReplySerializer(many=True, read_only=True)
    repliesCount = serializers.SerializerMethodField()

    class Meta:
        model = LectureDiscussion
        fields = [
            'id', 'discussionId', 'course', 'lecture', 'lectureTitle',
            'user', 'userName', 'userRole', 'userAvatar',
            'title', 'content', 'is_resolved', 'created_at', 'createdAt',
            'replies', 'repliesCount'
        ]
        read_only_fields = ['id', 'discussionId', 'user', 'created_at', 'createdAt', 'replies']

    def get_repliesCount(self, obj):
        return obj.replies.count()

    def get_userAvatar(self, obj):
        user = obj.user
        if hasattr(user, 'student_profile') and user.student_profile and user.student_profile.avatar:
            request = self.context.get('request')
            return request.build_absolute_uri(user.student_profile.avatar.url) if request else user.student_profile.avatar.url
        if hasattr(user, 'teacher_profile') and user.teacher_profile and user.teacher_profile.avatar:
            request = self.context.get('request')
            return request.build_absolute_uri(user.teacher_profile.avatar.url) if request else user.teacher_profile.avatar.url
        return None


class LectureNoteSerializer(serializers.ModelSerializer):
    noteId = serializers.IntegerField(source='id', read_only=True)
    timestampSeconds = serializers.IntegerField(source='timestamp_seconds', required=False)
    timestampFormatted = serializers.SerializerMethodField()
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    updatedAt = serializers.DateTimeField(source='updated_at', read_only=True)

    class Meta:
        model = LectureNote
        fields = [
            'id', 'noteId', 'student', 'lecture',
            'timestamp_seconds', 'timestampSeconds', 'timestampFormatted',
            'content', 'created_at', 'updated_at', 'createdAt', 'updatedAt'
        ]
        read_only_fields = ['id', 'noteId', 'student', 'created_at', 'updated_at', 'createdAt', 'updatedAt']

    def get_timestampFormatted(self, obj):
        secs = obj.timestamp_seconds or 0
        m = secs // 60
        s = secs % 60
        return f"{m:02d}:{s:02d}"

    def to_internal_value(self, data):
        mutable_data = data.copy() if hasattr(data, 'copy') else dict(data)
        if 'timestampSeconds' in mutable_data and 'timestamp_seconds' not in mutable_data:
            mutable_data['timestamp_seconds'] = mutable_data['timestampSeconds']
        return super().to_internal_value(mutable_data)
