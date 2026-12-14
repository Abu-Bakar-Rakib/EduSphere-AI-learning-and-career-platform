import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  getMyCourses,
  publishCourse,
  unpublishCourse,
} from "../../api/teacherCourseApi";
import {
  BookOpen,
  Plus,
  Search,
  ExternalLink,
  Edit,
  Video,
  FileQuestion,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import "./TeacherCourses.css";

const TeacherCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | PUBLISHED | DRAFT
  const navigate = useNavigate();

  const loadCourses = async () => {
    try {
      const res = await getMyCourses();
      setCourses(res.data || []);
    } catch (err) {
      console.error("Failed to load courses", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleTogglePublish = async (courseId, currentlyPublished) => {
    try {
      if (currentlyPublished) {
        await unpublishCourse(courseId);
      } else {
        await publishCourse(courseId);
      }
      loadCourses();
    } catch (err) {
      alert("Failed to update course status. Please try again.");
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.category?.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === "PUBLISHED") return matchesSearch && course.published;
    if (statusFilter === "DRAFT") return matchesSearch && !course.published;
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="tc-page">
        <div className="tc-loading-box">
          <div className="tc-spinner"></div>
          <p>Loading your courses...</p>
        </div>
      </div>
    );
  }

  const publishedCount = courses.filter((c) => c.published).length;
  const draftCount = courses.length - publishedCount;

  return (
    <div className="tc-page">
      <div className="tc-container">
        {/* HEADER */}
        <div className="tc-header">
          <div className="tc-header-text">
            <div className="tc-badge">
              <Sparkles size={14} />
              <span>Curriculum Studio</span>
            </div>
            <h1>Course Management</h1>
            <p>
              Author, structure, and publish your masterclasses and quizzes for eager students worldwide.
            </p>
          </div>

          <button
            className="tc-btn-create"
            onClick={() => navigate("/teacher/courses/new")}
          >
            <Plus size={18} />
            <span>Create New Course</span>
          </button>
        </div>

        {/* SEARCH & FILTERS BAR */}
        <div className="tc-toolbar">
          <div className="tc-search-box">
            <Search size={18} className="tc-search-icon" />
            <input
              type="text"
              placeholder="Search courses by title or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="tc-filter-tabs">
            <button
              className={`tc-tab ${statusFilter === "ALL" ? "active" : ""}`}
              onClick={() => setStatusFilter("ALL")}
            >
              All ({courses.length})
            </button>
            <button
              className={`tc-tab ${statusFilter === "PUBLISHED" ? "active" : ""}`}
              onClick={() => setStatusFilter("PUBLISHED")}
            >
              Published ({publishedCount})
            </button>
            <button
              className={`tc-tab ${statusFilter === "DRAFT" ? "active" : ""}`}
              onClick={() => setStatusFilter("DRAFT")}
            >
              Drafts ({draftCount})
            </button>
          </div>
        </div>

        {/* COURSES LIST / GRID */}
        {filteredCourses.length === 0 ? (
          <div className="tc-empty-card">
            <BookOpen size={48} className="tc-empty-icon" />
            <h3>No courses found</h3>
            <p>
              {searchQuery
                ? `No courses match your search "${searchQuery}".`
                : "You haven't authored any courses in this category yet."}
            </p>
            <button
              className="tc-btn-primary"
              onClick={() => navigate("/teacher/courses/new")}
            >
              <Plus size={16} />
              <span>Create Your First Course</span>
            </button>
          </div>
        ) : (
          <div className="tc-grid">
            {filteredCourses.map((course) => {
              const cId = course.courseId || course.id;
              const isFree = Number(course.price || 0) === 0;

              return (
                <div key={cId} className="tc-card">
                  <div className="tc-card-top">
                    <span className="tc-cat-tag">{course.category || "General"}</span>
                    <span
                      className={`tc-status-pill ${
                        course.published ? "published" : "draft"
                      }`}
                    >
                      {course.published ? (
                        <>
                          <CheckCircle2 size={12} /> Published
                        </>
                      ) : (
                        <>
                          <Clock size={12} /> Draft
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="tc-card-title">{course.title}</h3>
                  <p className="tc-card-desc">
                    {course.description || "No description provided."}
                  </p>

                  <div className="tc-card-meta">
                    <span className="tc-price-tag">
                      {isFree ? "Free Course" : `$${course.price}`}
                    </span>
                    <span className="tc-lecture-count">
                      <Video size={14} /> {course.lectures?.length || 0} Lectures
                    </span>
                  </div>

                  {/* ACTION BAR */}
                  <div className="tc-card-actions">
                    <button
                      className="tc-action-btn primary"
                      onClick={() => navigate(`/teacher/courses/${cId}/lectures`)}
                    >
                      <Video size={14} />
                      <span>Lectures</span>
                    </button>

                    <button
                      className="tc-action-btn secondary"
                      onClick={() => navigate(`/teacher/courses/${cId}/quiz`)}
                    >
                      <FileQuestion size={14} />
                      <span>Quiz</span>
                    </button>

                    <button
                      className={`tc-action-btn ${course.published ? "unpublish" : "publish"}`}
                      onClick={() => handleTogglePublish(cId, course.published)}
                    >
                      {course.published ? "Unpublish" : "Publish"}
                    </button>

                    <Link
                      to={`/course/${cId}`}
                      className="tc-action-btn icon-only"
                      title="View Student Page"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={16} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherCourses;
