"""
URL configuration for lms_backend project.
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse, HttpResponse
from apps.quizzes.views import AssignmentUploadView
from apps.courses.views_student import WishlistView, WishlistToggleView, WishlistCheckView
from apps.payments.views import InvoiceDownloadView
from apps.users.views_gamification import GamificationSummaryView


def home_view(request):
    """Landing page when visiting backend root (http://127.0.0.1:8080/)"""
    html_content = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EduSphere LMS - Backend API</title>
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            body { background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
            .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 40px; max-width: 620px; width: 100%; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); text-align: center; }
            .badge { display: inline-flex; align-items: center; gap: 8px; background: #064e3b; color: #34d399; padding: 6px 14px; border-radius: 9999px; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
            .badge::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
            h1 { font-size: 28px; margin-bottom: 12px; font-weight: 700; color: #ffffff; }
            p { color: #94a3b8; font-size: 15px; line-height: 1.6; margin-bottom: 28px; }
            .actions { display: flex; flex-direction: column; gap: 14px; }
            .btn { display: block; padding: 14px 20px; border-radius: 10px; font-size: 15px; font-weight: 600; text-decoration: none; transition: all 0.2s; }
            .btn-primary { background: #4f46e5; color: white; box-shadow: 0 4px 14px rgba(79, 70, 229, 0.4); }
            .btn-primary:hover { background: #4338ca; transform: translateY(-1px); }
            .btn-secondary { background: #334155; color: #e2e8f0; border: 1px solid #475569; }
            .btn-secondary:hover { background: #475569; }
            .credentials { margin-top: 28px; background: #0f172a; border-radius: 10px; padding: 16px; text-align: left; font-size: 13px; border: 1px solid #1e293b; }
            .credentials h3 { color: #cbd5e1; font-size: 13px; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.05em; }
            .cred-row { display: flex; justify-content: space-between; padding: 4px 0; color: #94a3b8; }
            .cred-row span:last-child { color: #38bdf8; font-family: monospace; font-size: 13px; }
        </style>
    </head>
    <body>
        <div class="card">
            <div class="badge">Backend API Active & Running</div>
            <h1>EduSphere LMS Backend</h1>
            <p>You have reached the <strong>Django REST Framework</strong> backend server (port 8080). To view and use the full application interface, open the <strong>React Frontend</strong>.</p>
            <div class="actions">
                <a href="http://localhost:5173" class="btn btn-primary" target="_blank">🚀 Open React Frontend (localhost:5173)</a>
                <a href="/admin/" class="btn btn-secondary">⚙️ Open Django Admin Panel</a>
            </div>
            <div class="credentials">
                <h3>Default Test Credentials</h3>
                <div class="cred-row"><span>Admin:</span><span>admin@lms.com / admin123</span></div>
                <div class="cred-row"><span>Teacher:</span><span>jane@teacher.com / password123</span></div>
                <div class="cred-row"><span>Student:</span><span>john@student.com / password123</span></div>
            </div>
        </div>
    </body>
    </html>
    """
    return HttpResponse(html_content)


def sockjs_info(request):
    """Fallback SockJS handshake endpoint"""
    return JsonResponse({
        "websocket": True,
        "origins": ["*:*"],
        "cookie_needed": False,
        "entropy": 123456789
    })


urlpatterns = [
    # Home landing page
    path('', home_view, name='home'),

    path('admin/', admin.site.urls),

    # SockJS fallback endpoints for frontend stomp/sockjs
    path('ws/info', sockjs_info),
    path('ws', sockjs_info),

    # Authentication
    path('api/auth/', include('apps.users.urls_auth')),

    # Courses
    path('api/courses/', include('apps.courses.urls')),
    path('api/teacher/', include('apps.courses.urls_teacher')),
    path('api/student/', include('apps.courses.urls_student')),

    # Users & Profiles
    path('api/admin/', include('apps.users.urls_admin')),
    path('api/user/', include('apps.users.urls_settings')),
    path('api/settings/', include('apps.users.urls_settings')),
    path('api/public/teachers', include('apps.users.urls_public')),
    path('api/public/teachers/', include('apps.users.urls_public')),
    path('api/student/gamification/summary', GamificationSummaryView.as_view(), name='gamification_summary'),
    path('api/', include('apps.users.urls_profile')),

    # Quizzes & Assignments
    path('api/quizzes/', include('apps.quizzes.urls')),
    path('api/assignments/upload', AssignmentUploadView.as_view(), name='assignment_upload'),

    # Reviews
    path('api/reviews/', include('apps.reviews.urls')),
    path('api/reviews', include('apps.reviews.urls')),

    # Notifications
    path('api/notifications/', include('apps.notifications.urls')),
    path('api/notifications', include('apps.notifications.urls')),

    # Certificates & Invoices
    path('api/certificates/', include('apps.certificates.urls')),
    path('api/student/certificates/', include('apps.certificates.urls')),
    path('api/student/invoices/<int:course_id>/download', InvoiceDownloadView.as_view(), name='student_invoice_download'),

    # Revenue & Payments
    path('api/revenue/', include('apps.payments.urls')),
    path('api/payments/', include('apps.payments.urls')),

    # Wishlist
    path('api/wishlist', WishlistView.as_view(), name='wishlist_list'),
    path('api/wishlist/', WishlistView.as_view(), name='wishlist_list_slash'),
    path('api/wishlist/toggle/<int:course_id>', WishlistToggleView.as_view(), name='wishlist_toggle'),
    path('api/wishlist/check/<int:course_id>', WishlistCheckView.as_view(), name='wishlist_check'),

    # AI Chat
    path('api/ai/', include('apps.ai.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
