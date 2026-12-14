from django.contrib import admin
from .models import (
    User, StudentProfile, TeacherProfile, TeacherEducation,
    TeacherExperience, Education, AdminProfile, VerificationCode, Wishlist
)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'email', 'role', 'is_active', 'created_at']
    list_filter = ['role', 'is_active']
    search_fields = ['name', 'email']


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'bio']


@admin.register(TeacherProfile)
class TeacherProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'years_of_experience', 'headline']


admin.site.register(TeacherEducation)
admin.site.register(TeacherExperience)
admin.site.register(Education)
admin.site.register(AdminProfile)
admin.site.register(VerificationCode)
admin.site.register(Wishlist)
