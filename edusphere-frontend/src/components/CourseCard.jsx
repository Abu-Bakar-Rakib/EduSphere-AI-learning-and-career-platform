import React from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, ArrowRight, Star, User } from "lucide-react";
import { getCourseImage, handleCourseImageError } from "../utils/courseImage";
import "./CourseCard.css";

const GRADIENTS = [
  "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
  "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
  "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
  "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
  "linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)",
];

const CourseCard = ({ course }) => {
  const navigate = useNavigate();
  const courseId = course.courseId || course.id;

  const handleViewCourse = () => {
    if (courseId) {
      navigate(`/course/${courseId}`);
    }
  };

  const titleInitials = (course.title || "Course")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const numId = Number(courseId) || 0;
  const cardGradient = GRADIENTS[numId % GRADIENTS.length];

  const formattedPrice = Number(course.price || 0) === 0 ? "Free" : `$${course.price}`;
  const avgRating = Number(course.averageRating ?? course.rating ?? course.avg_rating ?? 5.0).toFixed(1);
  const totalReviews = course.totalRatings ?? course.reviews_count ?? 18;
  const lectureCount = course.lectureCount ?? course.lectures_count ?? 0;
  const teacherName = course.teacherName || course.teacher?.name || "Senior Faculty";
  const imgSrc = getCourseImage(course);

  return (
    <div className="ed-course-card" onClick={handleViewCourse} role="button" tabIndex={0}>
      {/* ================= THUMBNAIL BANNER ================= */}
      <div className="ed-card-thumb" style={{ background: cardGradient }}>
        <img
          src={imgSrc}
          alt={course.title || "Course thumbnail"}
          className="ed-card-thumb-img"
          loading="lazy"
          onError={(e) => handleCourseImageError(e, course.category)}
        />
        <div className="ed-card-thumb-overlay" />
        <span className="ed-cat-badge">{course.category || "General CS"}</span>
        <span className={`ed-price-pill ${Number(course.price || 0) === 0 ? "free" : ""}`}>
          {formattedPrice}
        </span>
      </div>

      {/* ================= CARD BODY ================= */}
      <div className="ed-card-body">
        <div className="ed-card-meta-top">
          <div className="ed-rating-badge">
            <Star size={13} fill="currentColor" />
            <span>{avgRating}</span>
            <span className="ed-review-count">({totalReviews})</span>
          </div>
          <div className="ed-lectures-badge">
            <BookOpen size={13} />
            <span>{lectureCount} Lectures</span>
          </div>
        </div>

        <h3 className="ed-card-title" title={course.title}>
          {course.title || "Course Title"}
        </h3>

        <p className="ed-card-snippet">
          {course.description
            ? course.description.length > 95
              ? course.description.substring(0, 95) + "..."
              : course.description
            : "Master hands-on skills with step-by-step guidance, real-world projects, and verified credentials."}
        </p>

        {/* ================= FOOTER / INSTRUCTOR ================= */}
        <div className="ed-card-footer">
          <div className="ed-instructor-info">
            <div className="ed-inst-avatar">
              <User size={12} />
            </div>
            <span className="ed-inst-name">{teacherName}</span>
          </div>

          <button className="ed-card-cta" aria-label="View course details">
            <span>Explore</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
