from decimal import Decimal
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import Coupon
from apps.courses.models import Course


class ValidateCouponView(APIView):
    """
    POST /api/payments/coupons/validate
    Body: { "code": "SUMMER50", "courseId": 1 }
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        code = request.data.get('code', '').strip().upper()
        course_id = request.data.get('courseId')

        if not code:
            return Response({'error': 'Please provide a coupon code.'}, status=status.HTTP_400_BAD_REQUEST)

        coupon = Coupon.objects.filter(code__iexact=code, is_active=True).first()
        if not coupon:
            return Response({'error': f'Coupon "{code}" is invalid or does not exist.'}, status=status.HTTP_404_NOT_FOUND)

        # Check expiration
        if coupon.valid_until and coupon.valid_until < timezone.now():
            return Response({'error': f'Coupon "{code}" has expired.'}, status=status.HTTP_400_BAD_REQUEST)

        # Check max usage
        if coupon.times_used >= coupon.max_uses:
            return Response({'error': f'Coupon "{code}" has reached its maximum redemptions.'}, status=status.HTTP_400_BAD_REQUEST)

        # Check course scope
        if coupon.course_id and course_id and int(coupon.course_id) != int(course_id):
            return Response({'error': f'Coupon "{code}" is not valid for this specific course.'}, status=status.HTTP_400_BAD_REQUEST)

        # Calculate discounted price
        course = Course.objects.filter(id=course_id).first() if course_id else None
        original_price = float(course.price) if course else 0.0

        if coupon.discount_percent > 0:
            saved = round(original_price * (coupon.discount_percent / 100.0), 2)
            discounted_price = max(0.0, round(original_price - saved, 2))
            discount_type = 'PERCENT'
            discount_value = coupon.discount_percent
        else:
            saved = min(original_price, float(coupon.discount_amount))
            discounted_price = max(0.0, round(original_price - saved, 2))
            discount_type = 'FLAT'
            discount_value = float(coupon.discount_amount)

        return Response({
            'valid': True,
            'code': coupon.code,
            'discountType': discount_type,
            'discountValue': discount_value,
            'originalPrice': original_price,
            'discountedPrice': discounted_price,
            'savedAmount': saved,
            'message': f'Coupon {coupon.code} applied successfully! You saved ${saved:.2f}.'
        }, status=status.HTTP_200_OK)


class CouponListCreateView(APIView):
    """
    GET  /api/payments/coupons
    POST /api/payments/coupons
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        coupons = Coupon.objects.all().order_by('-created_at')
        data = [
            {
                'id': c.id,
                'code': c.code,
                'discountPercent': c.discount_percent,
                'discountAmount': float(c.discount_amount),
                'isActive': c.is_active,
                'maxUses': c.max_uses,
                'timesUsed': c.times_used,
                'validUntil': c.valid_until.isoformat() if c.valid_until else None,
                'courseId': c.course_id,
                'courseTitle': c.course.title if c.course else 'All Courses',
            }
            for c in coupons
        ]
        return Response(data)

    def post(self, request):
        code = request.data.get('code', '').strip().upper()
        discount_percent = int(request.data.get('discountPercent', 0) or 0)
        discount_amount = Decimal(str(request.data.get('discountAmount', 0.0) or 0.0))
        max_uses = int(request.data.get('maxUses', 100) or 100)
        course_id = request.data.get('courseId') or None

        if not code:
            return Response({'error': 'Coupon code is required.'}, status=status.HTTP_400_BAD_REQUEST)

        if Coupon.objects.filter(code__iexact=code).exists():
            return Response({'error': f'Coupon code "{code}" already exists.'}, status=status.HTTP_400_BAD_REQUEST)

        coupon = Coupon.objects.create(
            code=code,
            discount_percent=discount_percent,
            discount_amount=discount_amount,
            max_uses=max_uses,
            course_id=course_id,
            is_active=True
        )

        return Response({
            'id': coupon.id,
            'code': coupon.code,
            'discountPercent': coupon.discount_percent,
            'discountAmount': float(coupon.discount_amount),
            'message': f'Coupon {coupon.code} created successfully.'
        }, status=status.HTTP_201_CREATED)
