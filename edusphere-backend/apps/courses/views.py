from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from django.db.models import Q
from .models import Course, Lecture
from .serializers import CourseSerializer, CourseListSerializer, LectureSerializer
from apps.reviews.serializers import ReviewSerializer
from apps.reviews.models import Review

# Domain synonym & alias map for robust filtering
CATEGORY_DOMAIN_ALIASES = {
    'web & full-stack': [
        'Web & Full-Stack', 'Web Development', 'Frontend Development',
        'Backend Development', 'Full-Stack Development', 'Full Stack'
    ],
    'web development': [
        'Web Development', 'Web & Full-Stack', 'Frontend Development', 'Backend Development'
    ],
    'frontend development': [
        'Frontend Development', 'Web & Full-Stack', 'Web Development'
    ],
    'backend development': [
        'Backend Development', 'Web & Full-Stack', 'Web Development'
    ],
    'ai & machine learning': [
        'AI & Machine Learning', 'Artificial Intelligence', 'Machine Learning', 'Deep Learning'
    ],
    'cloud & devops': [
        'Cloud & DevOps', 'DevOps & Cloud', 'Cloud Computing', 'DevOps', 'AWS', 'Docker'
    ],
    'devops & cloud': [
        'DevOps & Cloud', 'Cloud & DevOps', 'Cloud Computing', 'DevOps', 'AWS', 'Docker'
    ],
    'cybersecurity': [
        'Cybersecurity', 'Information Security', 'Ethical Hacking', 'Security'
    ],
    'data science & sql': [
        'Data Science & SQL', 'Data Science', 'SQL', 'Data Analytics', 'Big Data'
    ],
    'data science': [
        'Data Science', 'Data Science & SQL', 'SQL', 'Data Analytics'
    ],
    'system architecture': [
        'System Architecture', 'Software Engineering', 'System Design', 'Distributed Systems'
    ],
    'software engineering': [
        'Software Engineering', 'System Architecture', 'System Design'
    ],
}


class CourseFilterView(APIView):
    """
    GET /api/courses/filter
    Maps to frontend fetchCourses() in courseService.js
    """
    permission_classes = [AllowAny]

    def get(self, request):
        page = int(request.query_params.get('page', 0))
        size = int(request.query_params.get('size', 6))
        category = request.query_params.get('category')
        min_price = request.query_params.get('minPrice')
        max_price = request.query_params.get('maxPrice')
        sort = request.query_params.get('sort')
        search = (request.query_params.get('search') or request.query_params.get('q') or '').strip()

        qs = Course.objects.filter(published=True, is_active=True).select_related('teacher')

        teacher_id = request.query_params.get('teacher') or request.query_params.get('teacherId')
        if teacher_id:
            try:
                qs = qs.filter(teacher_id=int(teacher_id))
            except ValueError:
                pass

        if category and category.lower() != 'all':
            cat_norm = category.lower().strip()
            cat_alt = cat_norm.replace('&', 'and')
            cat_alt_rev = cat_norm.replace('and', '&')
            
            aliases = (
                CATEGORY_DOMAIN_ALIASES.get(cat_norm) or
                CATEGORY_DOMAIN_ALIASES.get(cat_alt) or
                CATEGORY_DOMAIN_ALIASES.get(cat_alt_rev)
            )

            q_cat = Q(category__iexact=category) | Q(category__icontains=category)
            if aliases:
                for alias in aliases:
                    q_cat |= Q(category__iexact=alias) | Q(category__icontains=alias)
            qs = qs.filter(q_cat)

        if min_price:
            try:
                qs = qs.filter(price__gte=float(min_price))
            except ValueError:
                pass

        if max_price:
            try:
                qs = qs.filter(price__lte=float(max_price))
            except ValueError:
                pass

        if search:
            # Multi-term tokenized search across title, description, category, and teacher
            terms = [t for t in search.split() if t]
            for term in terms:
                qs = qs.filter(
                    Q(title__icontains=term) |
                    Q(description__icontains=term) |
                    Q(category__icontains=term) |
                    Q(teacher__name__icontains=term) |
                    Q(teacher__email__icontains=term)
                )

        if sort in ['price_asc', 'price,asc']:
            qs = qs.order_by('price')
        elif sort in ['price_desc', 'price,desc']:
            qs = qs.order_by('-price')
        elif sort in ['title', 'title,asc']:
            qs = qs.order_by('title')
        else:
            qs = qs.order_by('-created_at')

        total_elements = qs.count()
        total_pages = (total_elements + size - 1) // size if total_elements > 0 else 0
        start = page * size
        end = start + size
        courses_slice = qs[start:end]

        serializer = CourseListSerializer(courses_slice, many=True, context={'request': request})

        return Response({
            'courses': serializer.data,
            'content': serializer.data,
            'totalPages': total_pages,
            'totalElements': total_elements,
            'currentPage': page,
            'page': page,
            'size': size
        })


class CourseCategoriesView(APIView):
    """
    GET /api/courses/categories
    Returns distinct course categories, prioritizing top technical domains
    """
    permission_classes = [AllowAny]

    def get(self, request):
        canonical_domains = [
            "Web & Full-Stack",
            "AI & Machine Learning",
            "Cloud & DevOps",
            "Cybersecurity",
            "Data Science & SQL",
            "System Architecture",
        ]
        db_cats = list(Course.objects.filter(published=True, is_active=True)
                       .values_list('category', flat=True)
                       .distinct())
        
        combined = []
        for d in canonical_domains:
            if d not in combined:
                combined.append(d)
        for c in sorted(db_cats):
            if c and c not in combined:
                combined.append(c)
        return Response(combined)


class CourseListView(generics.ListAPIView):
    """
    GET /api/courses/
    """
    serializer_class = CourseListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = Course.objects.filter(published=True, is_active=True).select_related('teacher').order_by('-created_at')
        teacher_id = self.request.query_params.get('teacher') or self.request.query_params.get('teacherId')
        if teacher_id:
            try:
                qs = qs.filter(teacher_id=int(teacher_id))
            except ValueError:
                pass

        search = (self.request.query_params.get('search') or self.request.query_params.get('q') or '').strip()
        if search:
            terms = [t for t in search.split() if t]
            for term in terms:
                qs = qs.filter(
                    Q(title__icontains=term) |
                    Q(description__icontains=term) |
                    Q(category__icontains=term) |
                    Q(teacher__name__icontains=term) |
                    Q(teacher__email__icontains=term)
                )
        return qs


class CourseDetailView(APIView):
    """
    GET /api/courses/<pk>/
    """
    permission_classes = [AllowAny]

    def get(self, request, pk):
        course = Course.objects.filter(id=pk, is_active=True).select_related('teacher').first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = CourseSerializer(course, context={'request': request})
        data = serializer.data

        reviews = Review.objects.filter(course=course).select_related('student')
        data['reviews'] = ReviewSerializer(reviews, many=True, context={'request': request}).data

        return Response(data)
