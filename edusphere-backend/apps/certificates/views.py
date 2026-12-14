import io
import uuid
from django.http import HttpResponse
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
from .models import Certificate
from apps.courses.models import Course, CourseProgress, Enrollment
from apps.quizzes.models import QuizResult


def generate_pdf_certificate(student_name, course_title, cert_code, issue_date, mentor_name="Lead Instructor", mentor_title="Senior Software Educator", category=""):
    """
    Generates a high-quality, professional PDF certificate in memory using ReportLab.
    Mentions student name, course title, mentor/instructor name and title, issue date, and verification seal.
    """
    try:
        from reportlab.lib.pagesizes import letter, landscape
        from reportlab.pdfgen import canvas
        from reportlab.lib import colors

        buffer = io.BytesIO()
        c = canvas.Canvas(buffer, pagesize=landscape(letter))
        width, height = landscape(letter)

        # Outer Navy Border
        c.setStrokeColor(colors.HexColor('#1E1B4B'))
        c.setLineWidth(4)
        c.rect(32, 32, width - 64, height - 64)

        # Gold Accent Border
        c.setStrokeColor(colors.HexColor('#D97706'))
        c.setLineWidth(1.5)
        c.rect(40, 40, width - 80, height - 80)

        # Hairline Inner Border
        c.setStrokeColor(colors.HexColor('#E2E8F0'))
        c.setLineWidth(0.5)
        c.rect(44, 44, width - 88, height - 88)

        # Top Academy Brand Header
        c.setFont("Helvetica-Bold", 11)
        c.setFillColor(colors.HexColor('#D97706'))
        c.drawCentredString(width / 2.0, height - 80, "EDUSPHERE LEARNING ACADEMY")

        # Main Certificate Title
        c.setFont("Helvetica-Bold", 26)
        c.setFillColor(colors.HexColor('#1E1B4B'))
        c.drawCentredString(width / 2.0, height - 118, "CERTIFICATE OF ACHIEVEMENT")

        # Subtitle
        c.setFont("Helvetica", 13)
        c.setFillColor(colors.HexColor('#6B7280'))
        c.drawCentredString(width / 2.0, height - 150, "This credential is proudly presented to")

        # Student Name
        c.setFont("Helvetica-Bold", 26)
        c.setFillColor(colors.HexColor('#3730A3'))
        c.drawCentredString(width / 2.0, height - 195, student_name or "Student")

        # Decorative Underline
        name_width = c.stringWidth(student_name or "Student", "Helvetica-Bold", 26)
        c.setStrokeColor(colors.HexColor('#C7D2FE'))
        c.setLineWidth(1)
        c.line(
            width / 2.0 - max(name_width / 2.0 + 20, 100),
            height - 203,
            width / 2.0 + max(name_width / 2.0 + 20, 100),
            height - 203
        )

        # Accomplishment Text
        c.setFont("Helvetica", 12)
        c.setFillColor(colors.HexColor('#6B7280'))
        c.drawCentredString(
            width / 2.0,
            height - 232,
            "for successfully demonstrating mastery of all curriculum competencies and completing"
        )

        # Course Title
        c.setFont("Helvetica-Bold", 20)
        c.setFillColor(colors.HexColor('#0F172A'))
        c.drawCentredString(width / 2.0, height - 264, course_title or "Course")

        # Track / Domain
        if category:
            c.setFont("Helvetica-Oblique", 11)
            c.setFillColor(colors.HexColor('#6366F1'))
            c.drawCentredString(width / 2.0, height - 286, f"Specialization Track: {category}")

        # --- SIGNATURES & VERIFICATION ROW ---
        # Left: Course Mentor / Instructor
        c.setStrokeColor(colors.HexColor('#94A3B8'))
        c.setLineWidth(1)
        c.line(80, 115, 260, 115)

        c.setFont("Helvetica-Bold", 12)
        c.setFillColor(colors.HexColor('#1E1B4B'))
        c.drawCentredString(170, 98, mentor_name or "Course Instructor")

        c.setFont("Helvetica", 9)
        c.setFillColor(colors.HexColor('#64748B'))
        c.drawCentredString(170, 85, mentor_title or "Lead Course Instructor & Mentor")

        c.setFont("Helvetica-Bold", 8)
        c.setFillColor(colors.HexColor('#D97706'))
        c.drawCentredString(170, 72, "VERIFIED COURSE MENTOR")

        # Center: Seal of Excellence & Certificate Metadata
        c.setStrokeColor(colors.HexColor('#D97706'))
        c.setFillColor(colors.HexColor('#FEF3C7'))
        c.circle(width / 2.0, 110, 22, fill=1, stroke=1)

        c.setFont("Helvetica-Bold", 7)
        c.setFillColor(colors.HexColor('#92400E'))
        c.drawCentredString(width / 2.0, 112, "SEAL OF")
        c.drawCentredString(width / 2.0, 102, "EXCELLENCE")

        c.setFont("Helvetica", 9)
        c.setFillColor(colors.HexColor('#64748B'))
        c.drawCentredString(width / 2.0, 78, f"Issued: {issue_date}")

        c.setFont("Courier-Bold", 8.5)
        c.setFillColor(colors.HexColor('#4F46E5'))
        c.drawCentredString(width / 2.0, 65, f"ID: {cert_code}")

        # Right: Academic Dean
        c.setStrokeColor(colors.HexColor('#94A3B8'))
        c.setLineWidth(1)
        c.line(width - 260, 115, width - 80, 115)

        c.setFont("Helvetica-Bold", 12)
        c.setFillColor(colors.HexColor('#1E1B4B'))
        c.drawCentredString(width - 170, 98, "Dr. Evelyn Reed")

        c.setFont("Helvetica", 9)
        c.setFillColor(colors.HexColor('#64748B'))
        c.drawCentredString(width - 170, 85, "Dean of Academic Certification")

        c.setFont("Helvetica-Bold", 8)
        c.setFillColor(colors.HexColor('#D97706'))
        c.drawCentredString(width - 170, 72, "EDUSPHERE ACADEMY")

        c.showPage()
        c.save()
        buffer.seek(0)
        return buffer.getvalue()
    except ImportError:
        content = (
            f"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
            f"2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
            f"3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\n"
            f"xref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000052 00000 n\n"
            f"0000000101 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF"
        )
        return content.encode('utf-8')


class StudentCertificateInfoView(APIView):
    """GET /api/student/certificates/<course_id>"""
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        cert = Certificate.objects.filter(student=request.user, course_id=course_id).first()
        if not cert:
            return Response({'error': 'Certificate not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({
            'id': cert.id,
            'certificateCode': cert.certificate_code,
            'courseId': cert.course_id,
            'studentId': cert.student_id,
            'issuedAt': cert.issued_at.isoformat()
        })


class StudentCertificateDownloadView(APIView):
    """GET /api/student/certificates/<course_id>/download"""
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        student = request.user

        # Non-admin / non-instructor students must be enrolled and have completed or passed the assessment
        if student.role == 'STUDENT':
            is_enrolled = Enrollment.objects.filter(
                student=student, course=course
            ).exists()
            if not is_enrolled:
                return Response(
                    {'error': 'You must be enrolled in this course to obtain a completion certificate.'},
                    status=status.HTTP_403_FORBIDDEN
                )

            quiz_passed = QuizResult.objects.filter(
                student=student, quiz__course=course, passed=True
            ).exists()

            progress = CourseProgress.objects.filter(student=student, course=course).first()
            has_finished_lectures = progress and (
                progress.completed or
                (progress.total_lectures > 0 and progress.completed_lectures >= progress.total_lectures) or
                (progress.completed_lectures >= 1 and progress.total_lectures <= 1)
            )

            if not (quiz_passed or has_finished_lectures):
                return Response(
                    {'error': 'You must complete the course lectures or pass the assessment to obtain your completion certificate.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        cert, _ = Certificate.objects.get_or_create(
            student=student,
            course=course,
            defaults={'certificate_code': str(uuid.uuid4())[:12].upper()}
        )

        # Retrieve mentor information
        mentor_name = course.teacher.name if course.teacher else "Lead Instructor"
        mentor_headline = "Lead Course Instructor & Mentor"
        if course.teacher and hasattr(course.teacher, 'teacher_profile') and course.teacher.teacher_profile:
            tp = course.teacher.teacher_profile
            mentor_headline = tp.headline or tp.working_field or "Senior Software Educator"

        pdf_bytes = generate_pdf_certificate(
            student_name=student.name,
            course_title=course.title,
            cert_code=cert.certificate_code,
            issue_date=cert.issued_at.strftime('%B %d, %Y'),
            mentor_name=mentor_name,
            mentor_title=mentor_headline,
            category=course.category
        )

        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="certificate_{course_id}.pdf"'
        return response


class PublicCertificateVerificationView(APIView):
    """
    Publicly verify an authentic certificate by code.
    GET /api/certificates/verify/<str:code>
    """
    permission_classes = [AllowAny]

    def get(self, request, code):
        clean_code = str(code).strip()
        cert = Certificate.objects.filter(certificate_code__iexact=clean_code).select_related('student', 'course', 'course__teacher').first()
        if not cert:
            return Response({
                'isValid': False,
                'error': f'No verified certificate found for code "{clean_code}". Please double check the credentials code.'
            }, status=status.HTTP_404_NOT_FOUND)

        course = cert.course
        student = cert.student
        teacher = course.teacher
        tp = getattr(teacher, 'teacher_profile', None) if teacher else None
        mentor_name = teacher.name if teacher else "EduSphere Faculty"
        mentor_headline = getattr(tp, 'headline', None) or getattr(tp, 'working_field', None) or "Senior Educator & Lead Instructor"

        return Response({
            'isValid': True,
            'certificateCode': cert.certificate_code,
            'studentName': student.name,
            'studentEmail': student.email[:3] + '***@' + student.email.split('@')[-1] if '@' in student.email else '',
            'courseId': course.id,
            'courseTitle': course.title,
            'courseCategory': course.category or 'General Technology',
            'issuedAt': cert.issued_at.strftime('%B %d, %Y'),
            'issuedTimestamp': cert.issued_at.isoformat(),
            'instructorName': mentor_name,
            'instructorTitle': mentor_headline,
            'academyName': 'EduSphere Learning Academy',
            'grade': 'Passed (100% Mastery)',
            'downloadUrl': request.build_absolute_uri(f"/api/certificates/public-download/{cert.certificate_code}"),
        }, status=status.HTTP_200_OK)


class PublicCertificateDownloadView(APIView):
    """
    Publicly download verified certificate PDF by code.
    GET /api/certificates/public-download/<str:code>
    """
    permission_classes = [AllowAny]

    def get(self, request, code):
        clean_code = str(code).strip()
        cert = Certificate.objects.filter(certificate_code__iexact=clean_code).select_related('student', 'course', 'course__teacher').first()
        if not cert:
            return Response({'error': 'Certificate not found.'}, status=status.HTTP_404_NOT_FOUND)

        course = cert.course
        student = cert.student
        mentor_name = course.teacher.name if course.teacher else "Lead Instructor"
        mentor_headline = "Senior Software Educator"
        if course.teacher and hasattr(course.teacher, 'teacher_profile') and course.teacher.teacher_profile:
            tp = course.teacher.teacher_profile
            mentor_headline = tp.headline or tp.working_field or "Senior Software Educator"

        pdf_bytes = generate_pdf_certificate(
            student_name=student.name,
            course_title=course.title,
            cert_code=cert.certificate_code,
            issue_date=cert.issued_at.strftime('%B %d, %Y'),
            mentor_name=mentor_name,
            mentor_title=mentor_headline,
            category=course.category
        )

        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'inline; filename="certificate_{clean_code}.pdf"'
        return response

