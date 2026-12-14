from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import AiConversation, AiMessage
from apps.courses.models import Course


class AiChatView(APIView):
    """
    POST /api/ai/chat
    Body: { message, userId }
    Returns: { reply, actionType, actionPayload }
    Works for both logged in users and guests.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        user_msg = request.data.get('message', '').strip()
        user = request.user if (request.user and request.user.is_authenticated) else None

        if not user_msg:
            return Response({
                'reply': "Please ask a question!",
                'actionType': "NONE",
                'actionPayload': "NONE"
            })

        # Save message to conversation history if user logged in
        conv = None
        if user:
            conv, _ = AiConversation.objects.get_or_create(user=user)
            AiMessage.objects.create(conversation=conv, role='user', content=user_msg)

        msg_lower = user_msg.lower()

        # Intelligent career / course routing logic
        if any(w in msg_lower for w in ['course', 'learn', 'recommend', 'study', 'start']):
            courses = Course.objects.filter(published=True, is_active=True)
            if 'python' in msg_lower:
                courses = courses.filter(title__icontains='python')
            elif 'react' in msg_lower or 'frontend' in msg_lower:
                courses = courses.filter(title__icontains='react')
            elif 'ai' in msg_lower or 'machine learning' in msg_lower:
                courses = courses.filter(category__icontains='AI')

            matched = courses.first()
            if matched:
                reply = f"I recommend checking out '{matched.title}'. It's a great course in {matched.category}."
                action_type = "NAVIGATE"
                action_payload = f"/course/{matched.id}"
            else:
                reply = "We have many top-rated courses available! Let me take you to the course catalog."
                action_type = "NAVIGATE"
                action_payload = "/browse"

        elif any(w in msg_lower for w in ['mentor', 'teacher', 'instructor', 'help']):
            reply = "You can explore our qualified industry mentors and view their expertise."
            action_type = "NAVIGATE"
            action_payload = "/mentors"

        elif any(w in msg_lower for w in ['path', 'roadmap', 'matrix', 'career']):
            reply = "Explore our exhaustive computer science career matrix and visual roadmaps."
            action_type = "NAVIGATE"
            action_payload = "/paths"

        elif any(w in msg_lower for w in ['certificate', 'cert', 'complete']):
            reply = "You can download your earned certificates from your student dashboard once a course is completed."
            action_type = "NONE"
            action_payload = "NONE"

        elif any(w in msg_lower for w in ['dashboard', 'progress', 'enrolled']):
            reply = "Here is your learning dashboard to view all your enrolled courses and lecture progress."
            action_type = "NAVIGATE"
            action_payload = "/student/dashboard"

        else:
            reply = "I'm here to guide your learning journey! You can ask me to recommend courses, find mentors, or guide you through career roadmaps."
            action_type = "NONE"
            action_payload = "NONE"

        if conv:
            AiMessage.objects.create(conversation=conv, role='assistant', content=reply)
            conv.last_message_snippet = reply[:100]
            conv.save(update_fields=['last_message_snippet'])

        return Response({
            'reply': reply,
            'actionType': action_type,
            'actionPayload': action_payload
        })
