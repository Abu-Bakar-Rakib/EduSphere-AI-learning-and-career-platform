from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'student', 'student_name', 'student_avatar', 'course', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'student', 'created_at']

    def get_student_avatar(self, obj):
        try:
            profile = obj.student.studentprofile
            if profile.avatar:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(profile.avatar.url)
                return profile.avatar.url
        except Exception:
            pass
        return None

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError('Rating must be between 1 and 5.')
        return value
