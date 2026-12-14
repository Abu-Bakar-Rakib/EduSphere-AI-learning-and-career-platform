from rest_framework.permissions import BasePermission


class IsStudent(BasePermission):
    message = "Access restricted to Students only."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'STUDENT')


class IsTeacher(BasePermission):
    message = "Access restricted to Teachers only."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'TEACHER')


class IsAdmin(BasePermission):
    message = "Access restricted to Administrators only."

    def has_permission(self, request, view):
        return bool(
            request.user and request.user.is_authenticated and (
                request.user.role == 'ADMIN' or request.user.is_staff or request.user.is_superuser
            )
        )
