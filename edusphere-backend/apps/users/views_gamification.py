from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .services_gamification import get_user_gamification_summary, record_user_activity


class GamificationSummaryView(APIView):
    """
    GET /api/student/gamification/summary
    Returns daily learning streak, unlocked badges, and 52-week activity heatmap.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = get_user_gamification_summary(request.user)
        return Response(data)
