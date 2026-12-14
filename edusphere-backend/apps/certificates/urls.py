from django.urls import path
from .views import (
    StudentCertificateInfoView,
    StudentCertificateDownloadView,
    PublicCertificateVerificationView,
    PublicCertificateDownloadView,
)

urlpatterns = [
    # Student endpoints
    path('<int:course_id>', StudentCertificateInfoView.as_view(), name='certificate_info'),
    path('<int:course_id>/download', StudentCertificateDownloadView.as_view(), name='certificate_download'),

    # Public Verification & Download
    path('verify/<str:code>', PublicCertificateVerificationView.as_view(), name='certificate_verify'),
    path('public-download/<str:code>', PublicCertificateDownloadView.as_view(), name='certificate_public_download'),
]
