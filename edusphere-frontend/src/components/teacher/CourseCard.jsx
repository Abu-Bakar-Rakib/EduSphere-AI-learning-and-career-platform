import React from "react";
import { getCourseImage, handleCourseImageError } from "../../utils/courseImage";
import "./CourseCard.css";

const CourseCard = ({ course, onManage }) => {
  return (
    <div className="course-card">
      <div className="teacher-course-thumb">
        <img
          src={getCourseImage(course)}
          alt={course.title}
          className="teacher-course-thumb-img"
          loading="lazy"
          onError={(e) => handleCourseImageError(e, course.category)}
        />
      </div>
      <h3>{course.title}</h3>
      <p className="description">{course.description}</p>

      <div className="course-meta">
        <span className={`status ${course.published ? "published" : "draft"}`}>
          {course.published ? "Published" : "Draft"}
        </span>
        <div className="course-rating-mini">
            <span className="star">⭐</span>
            <span className="avg">{Number(course.averageRating ?? course.rating ?? 0).toFixed(1)}</span>
            <span className="count">({course.totalRatings || 0})</span>
        </div>
      </div>

      <button className="secondary-btn" onClick={onManage}>
        Manage Course
      </button>
    </div>
  );
};

export default CourseCard;
