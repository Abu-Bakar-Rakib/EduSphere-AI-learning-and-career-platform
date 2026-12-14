import datetime
from django.utils import timezone
from .models import User, UserActivityLog, UserStreak, UserBadge
from apps.courses.models import CompletedLecture, Enrollment
from apps.quizzes.models import QuizResult
from apps.certificates.models import Certificate


BADGE_DEFINITIONS = {
    'FIRST_STEP': {
        'title': 'First Step',
        'description': 'Watched and completed your first lecture video.',
        'icon': 'play-circle',
    },
    'QUIZ_ACE': {
        'title': 'Quiz Ace',
        'description': 'Scored a perfect 100% on a course assessment.',
        'icon': 'award',
    },
    'GRADUATE': {
        'title': 'Certified Graduate',
        'description': 'Earned an official course completion certificate.',
        'icon': 'graduation-cap',
    },
    'KNOWLEDGE_SEEKER': {
        'title': 'Knowledge Seeker',
        'description': 'Enrolled in learning courses on EduSphere LMS.',
        'icon': 'book-open',
    },
    'STREAK_WARRIOR': {
        'title': 'Streak Warrior',
        'description': 'Maintained a consecutive 3-day learning streak.',
        'icon': 'flame',
    },
}


def award_badge_if_eligible(user, badge_key):
    """Safely award a badge if not already unlocked"""
    if badge_key not in BADGE_DEFINITIONS:
        return None
    badge, created = UserBadge.objects.get_or_create(
        user=user,
        badge_key=badge_key,
        defaults={
            'title': BADGE_DEFINITIONS[badge_key]['title'],
            'description': BADGE_DEFINITIONS[badge_key]['description'],
            'icon': BADGE_DEFINITIONS[badge_key]['icon'],
        }
    )
    return badge if created else None


def record_user_activity(user, activity_type='LEARNING'):
    """
    Records an activity event for the user, calculates/updates their daily streak,
    and evaluates badge unlocks.
    """
    if not user or not user.is_authenticated:
        return

    today = timezone.now().date()

    # 1. Log or increment activity for today
    log, created = UserActivityLog.objects.get_or_create(
        user=user,
        date=today,
        activity_type=activity_type,
        defaults={'count': 1}
    )
    if not created:
        log.count += 1
        log.save()

    # 2. Update Streak
    streak, _ = UserStreak.objects.get_or_create(user=user)
    last_date = streak.last_activity_date

    if not last_date:
        streak.current_streak = 1
        streak.longest_streak = 1
        streak.last_activity_date = today
        streak.save()
    elif last_date == today:
        # Already active today, streak unchanged
        pass
    elif last_date == today - datetime.timedelta(days=1):
        # Active yesterday -> Streak continues!
        streak.current_streak += 1
        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak
        streak.last_activity_date = today
        streak.save()
    else:
        # Missed at least one day -> reset to 1
        streak.current_streak = 1
        streak.last_activity_date = today
        streak.save()

    # 3. Check Badge Eligibility
    # First Step
    if CompletedLecture.objects.filter(student=user).exists():
        award_badge_if_eligible(user, 'FIRST_STEP')

    # Knowledge Seeker
    if Enrollment.objects.filter(student=user).exists():
        award_badge_if_eligible(user, 'KNOWLEDGE_SEEKER')

    # Quiz Ace
    if QuizResult.objects.filter(student=user, score__gte=100.0).exists():
        award_badge_if_eligible(user, 'QUIZ_ACE')

    # Certified Graduate
    if Certificate.objects.filter(student=user).exists():
        award_badge_if_eligible(user, 'GRADUATE')

    # Streak Warrior (3 days or more)
    if streak.current_streak >= 3:
        award_badge_if_eligible(user, 'STREAK_WARRIOR')


def get_user_gamification_summary(user):
    """
    Returns full gamification status for a user:
    - Current streak & longest streak
    - Badges unlocked
    - 52-week activity heatmap (grouped by date)
    """
    if not user or not user.is_authenticated:
        return {
            'currentStreak': 0,
            'longestStreak': 0,
            'badges': [],
            'heatmap': {},
            'totalActiveDays': 0,
        }

    streak, _ = UserStreak.objects.get_or_create(user=user)

    # Make sure default badges are evaluated if user already completed items
    record_user_activity(user, 'LOGIN_CHECK')

    # Badges
    badges = [
        {
            'id': b.id,
            'key': b.badge_key,
            'title': b.title,
            'description': b.description,
            'icon': b.icon,
            'awardedAt': b.awarded_at.strftime('%b %d, %Y'),
            'unlocked': True,
        }
        for b in user.badges.all()
    ]

    # Also list locked badges so user can see what to strive for
    unlocked_keys = {b['key'] for b in badges}
    all_badges = list(badges)
    for k, v in BADGE_DEFINITIONS.items():
        if k not in unlocked_keys:
            all_badges.append({
                'id': None,
                'key': k,
                'title': v['title'],
                'description': v['description'],
                'icon': v['icon'],
                'awardedAt': None,
                'unlocked': False,
            })

    # Activity Heatmap: Last 365 days
    today = timezone.now().date()
    one_year_ago = today - datetime.timedelta(days=365)
    logs = UserActivityLog.objects.filter(user=user, date__gte=one_year_ago)

    heatmap = {}
    for l in logs:
        d_str = l.date.strftime('%Y-%m-%d')
        heatmap[d_str] = heatmap.get(d_str, 0) + l.count

    return {
        'currentStreak': streak.current_streak,
        'longestStreak': streak.longest_streak,
        'lastActivityDate': streak.last_activity_date.strftime('%Y-%m-%d') if streak.last_activity_date else None,
        'badges': all_badges,
        'unlockedBadgesCount': len(badges),
        'totalBadgesCount': len(BADGE_DEFINITIONS),
        'heatmap': heatmap,
        'totalActiveDays': len(heatmap),
    }
