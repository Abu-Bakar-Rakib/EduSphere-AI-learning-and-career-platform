from django.urls import path
from .views import (
    TeacherRevenueSummaryView,
    AdminRevenueSummaryView,
    RequestWithdrawalView,
    MyWithdrawalsView,
    AdminAllPendingWithdrawalsView,
    AdminCompleteWithdrawalView,
    RevenueSyncView,
    AdminAllHistoryView,
)
from .views_coupon import (
    ValidateCouponView,
    CouponListCreateView,
)

urlpatterns = [
    path('teacher/summary', TeacherRevenueSummaryView.as_view(), name='revenue_teacher_summary'),
    path('admin/summary', AdminRevenueSummaryView.as_view(), name='revenue_admin_summary'),
    path('withdraw', RequestWithdrawalView.as_view(), name='revenue_withdraw'),
    path('my-withdrawals', MyWithdrawalsView.as_view(), name='revenue_my_withdrawals'),
    path('admin/all-pending', AdminAllPendingWithdrawalsView.as_view(), name='revenue_admin_pending'),
    path('admin/complete/<int:pk>', AdminCompleteWithdrawalView.as_view(), name='revenue_admin_complete'),
    path('sync', RevenueSyncView.as_view(), name='revenue_sync'),
    path('admin/all-history', AdminAllHistoryView.as_view(), name='revenue_admin_history'),

    # Promotional Coupons
    path('coupons/validate', ValidateCouponView.as_view(), name='coupon_validate'),
    path('coupons', CouponListCreateView.as_view(), name='coupon_list_create'),
    path('coupons/', CouponListCreateView.as_view(), name='coupon_list_create_slash'),
]
