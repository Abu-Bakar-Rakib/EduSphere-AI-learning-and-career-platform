from rest_framework import serializers
from .models import Course, Lecture, Enrollment, CourseProgress, CompletedLecture
from apps.reviews.models import Review


class LectureSerializer(serializers.ModelSerializer):
    lectureId = serializers.IntegerField(source='id', read_only=True)
    orderIndex = serializers.IntegerField(source='lecture_order', required=False)
    videoUrl = serializers.CharField(source='video_url', required=False, allow_blank=True)

    class Meta:
        model = Lecture
        fields = ['id', 'lectureId', 'title', 'video_url', 'videoUrl', 'duration', 'lecture_order', 'orderIndex', 'course', 'created_at']
        read_only_fields = ['id', 'lectureId', 'created_at']

    def to_internal_value(self, data):
        mutable_data = data.copy() if hasattr(data, 'copy') else dict(data)
        if 'videoUrl' in mutable_data and 'video_url' not in mutable_data:
            mutable_data['video_url'] = mutable_data['videoUrl']
        if 'orderIndex' in mutable_data and 'lecture_order' not in mutable_data:
            mutable_data['lecture_order'] = mutable_data['orderIndex']
        return super().to_internal_value(mutable_data)


class CourseSerializer(serializers.ModelSerializer):
    courseId = serializers.IntegerField(source='id', read_only=True)
    teacher_name = serializers.SerializerMethodField()
    teacherName = serializers.SerializerMethodField()
    teacherId = serializers.IntegerField(source='teacher.id', read_only=True)
    avg_rating = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    averageRating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    totalRatings = serializers.SerializerMethodField()
    lectureCount = serializers.IntegerField(source='lectures_count', read_only=True)
    lectures = LectureSerializer(many=True, read_only=True)
    thumbnailUrl = serializers.SerializerMethodField()
    thumbnail_url = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'courseId', 'title', 'description', 'price', 'published', 'category',
            'created_at', 'updated_at', 'teacher', 'teacher_name', 'teacherName', 'teacherId',
            'lectures_count', 'lectureCount', 'is_active', 'thumbnail', 'thumbnailUrl', 'thumbnail_url',
            'avg_rating', 'rating', 'averageRating', 'totalRatings',
            'lectures', 'reviews_count'
        ]
        read_only_fields = ['id', 'courseId', 'created_at', 'updated_at', 'teacher']

    def get_thumbnailUrl(self, obj):
        if not obj.thumbnail:
            return None
        s = str(obj.thumbnail).strip()
        if s.startswith('http://') or s.startswith('https://'):
            return s
        request = self.context.get('request')
        if request:
            try:
                return request.build_absolute_uri(s if s.startswith('/') else f'/media/{s}')
            except Exception:
                pass
        return s if s.startswith('/') else f'/media/{s}'

    def get_thumbnail_url(self, obj):
        return self.get_thumbnailUrl(obj)

    def get_teacher_name(self, obj):
        return obj.teacher.name if obj.teacher else None

    def get_teacherName(self, obj):
        return self.get_teacher_name(obj)

    def get_avg_rating(self, obj):
        from django.db.models import Avg
        result = Review.objects.filter(course=obj).aggregate(Avg('rating'))
        avg = result.get('rating__avg')
        return round(avg, 1) if avg is not None else 0.0

    def get_rating(self, obj):
        return self.get_avg_rating(obj)

    def get_averageRating(self, obj):
        return self.get_avg_rating(obj)

    def get_reviews_count(self, obj):
        return Review.objects.filter(course=obj).count()

    def get_totalRatings(self, obj):
        return self.get_reviews_count(obj)


class CourseListSerializer(serializers.ModelSerializer):
    courseId = serializers.IntegerField(source='id', read_only=True)
    teacher_name = serializers.SerializerMethodField()
    teacherName = serializers.SerializerMethodField()
    teacherId = serializers.IntegerField(source='teacher.id', read_only=True)
    avg_rating = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    averageRating = serializers.SerializerMethodField()
    totalRatings = serializers.SerializerMethodField()
    lectureCount = serializers.IntegerField(source='lectures_count', read_only=True)
    thumbnailUrl = serializers.SerializerMethodField()
    thumbnail_url = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'courseId', 'title', 'description', 'price', 'published', 'category',
            'created_at', 'teacher', 'teacher_name', 'teacherName', 'teacherId',
            'lectures_count', 'lectureCount', 'is_active', 'thumbnail', 'thumbnailUrl', 'thumbnail_url',
            'avg_rating', 'rating', 'averageRating', 'totalRatings'
        ]

    def get_thumbnailUrl(self, obj):
        if not obj.thumbnail:
            return None
        s = str(obj.thumbnail).strip()
        if s.startswith('http://') or s.startswith('https://'):
            return s
        request = self.context.get('request')
        if request:
            try:
                return request.build_absolute_uri(s if s.startswith('/') else f'/media/{s}')
            except Exception:
                pass
        return s if s.startswith('/') else f'/media/{s}'

    def get_thumbnail_url(self, obj):
        return self.get_thumbnailUrl(obj)

    def get_teacher_name(self, obj):
        return obj.teacher.name if obj.teacher else None

    def get_teacherName(self, obj):
        return self.get_teacher_name(obj)

    def get_avg_rating(self, obj):
        from django.db.models import Avg
        result = Review.objects.filter(course=obj).aggregate(Avg('rating'))
        avg = result.get('rating__avg')
        return round(avg, 1) if avg is not None else 0.0

    def get_rating(self, obj):
        return self.get_avg_rating(obj)

    def get_averageRating(self, obj):
        return self.get_avg_rating(obj)

    def get_totalRatings(self, obj):
        return Review.objects.filter(course=obj).count()


class EnrollmentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    course_thumbnail = serializers.CharField(source='course.thumbnail', read_only=True)
    course_thumbnail_url = serializers.SerializerMethodField()
    thumbnailUrl = serializers.SerializerMethodField()
    course_category = serializers.CharField(source='course.category', read_only=True)
    teacher_name = serializers.CharField(source='course.teacher.name', read_only=True)
    courseId = serializers.IntegerField(source='course.id', read_only=True)
    lectures_count = serializers.IntegerField(source='course.lectures_count', read_only=True)
    progress_percentage = serializers.SerializerMethodField()
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = [
            'id', 'student', 'course', 'courseId', 'course_title',
            'course_thumbnail', 'course_thumbnail_url', 'thumbnailUrl', 'course_category', 'teacher_name',
            'lectures_count', 'status', 'enrolled_at',
            'progress_percentage', 'is_completed'
        ]
        read_only_fields = ['id', 'student', 'enrolled_at']

    def get_course_thumbnail_url(self, obj):
        if not obj.course or not obj.course.thumbnail:
            return None
        s = str(obj.course.thumbnail).strip()
        if s.startswith('http://') or s.startswith('https://'):
            return s
        request = self.context.get('request')
        if request:
            try:
                return request.build_absolute_uri(s if s.startswith('/') else f'/media/{s}')
            except Exception:
                pass
        return s if s.startswith('/') else f'/media/{s}'

    def get_thumbnailUrl(self, obj):
        return self.get_course_thumbnail_url(obj)

    def get_progress_percentage(self, obj):
        from .models import CourseProgress
        prog = CourseProgress.objects.filter(student=obj.student, course=obj.course).first()
        if prog and prog.total_lectures > 0:
            return round((prog.completed_lectures / prog.total_lectures) * 100, 1)
        return 0

    def get_is_completed(self, obj):
        from .models import CourseProgress
        prog = CourseProgress.objects.filter(student=obj.student, course=obj.course).first()
        return prog.completed if prog else False


class CourseProgressSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    progress_percentage = serializers.SerializerMethodField()

    class Meta:
        model = CourseProgress
        fields = [
            'id', 'student', 'course', 'course_title',
            'completed_lectures', 'total_lectures', 'completed', 'progress_percentage'
        ]
        read_only_fields = ['id', 'student']

    def get_progress_percentage(self, obj):
        if obj.total_lectures == 0:
            return 0
        return round((obj.completed_lectures / obj.total_lectures) * 100, 1)


class CompletedLectureSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompletedLecture
        fields = ['id', 'student', 'lecture', 'completed_at']
        read_only_fields = ['id', 'student', 'completed_at']
