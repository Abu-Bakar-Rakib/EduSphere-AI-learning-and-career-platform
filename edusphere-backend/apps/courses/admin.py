from django.contrib import admin
from .models import Course, Lecture, Enrollment, CourseProgress, CompletedLecture


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'teacher', 'category', 'price', 'published', 'is_active', 'created_at']
    list_filter = ['published', 'is_active', 'category']
    search_fields = ['title', 'category']


@admin.register(Lecture)
class LectureAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'course', 'lecture_order', 'duration']
    list_filter = ['course']


admin.site.register(Enrollment)
admin.site.register(CourseProgress)
admin.site.register(CompletedLecture)
