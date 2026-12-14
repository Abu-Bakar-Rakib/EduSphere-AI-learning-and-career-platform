import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  BookOpen,
  Users,
  DollarSign,
  Video,
  Plus,
  ArrowRight,
  TrendingUp,
  Search,
  ExternalLink,
  Edit,
  FileQuestion,
  Wallet,
  Sparkles,
  CheckCircle,
  Clock,
  Layers,
  Award,
} from "lucide-react";
import { getTeacherDashboard } from "../api/teacherApi";
import { getMyCourses } from "../api/teacherCourseApi";
import { getCourseImage, handleCourseImageError } from "../utils/courseImage";
import { useAuth } from "../context/AuthContext";
import "./TeacherDashboard.css";

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, PUBLISHED, DRAFT

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [dashboardRes, coursesRes] = await Promise.allSettled([
          getTeacherDashboard(),
          getMyCourses(),
        ]);

        let loadedStats = null;
        let loadedCourses = [];

        if (dashboardRes.status === "fulfilled" && dashboardRes.value?.data) {
          loadedStats = dashboardRes.value.data;
          setStats(loadedStats);
        }

        if (coursesRes.status === "fulfilled" && Array.isArray(coursesRes.value?.data)) {
          loadedCourses = coursesRes.value.data;
        } else if (loadedStats?.recentCourses && Array.isArray(loadedStats.recentCourses)) {
          loadedCourses = loadedStats.recentCourses;
        }

        setCourses(loadedCourses);
      } catch (err) {
        console.error("Teacher dashboard load failed", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="teacher-dashboard">
        <div className="dashboard-loading-state">
          <div className="dash-spinner"></div>
          <p>Loading instructor workspace...</p>
        </div>
      </div>
    );
  }

  const publishedCount = courses.filter((c) => c.published).length;
  const draftCount = courses.length - publishedCount;

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.category?.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === "PUBLISHED") return matchesSearch && course.published;
    if (statusFilter === "DRAFT") return matchesSearch && !course.published;
    return matchesSearch;
  });

  return (
    <div className="teacher-dashboard">
      <div className="dashboard-inner-container">
        {/* ================= HERO HEADER ================= */}
        <div className="dash-hero-header">
          <div className="dash-hero-text">
            <div className="dash-badge">
              <Sparkles size={14} />
              <span>Instructor Studio</span>
            </div>
            <h1>Welcome back, {user?.name || "Instructor"} 👋</h1>
            <p className="dash-subtitle">
              Monitor your student enrollments, course engagement metrics, and revenue growth.
            </p>
          </div>

          <div className="dash-header-actions">
            <button
              className="dash-btn-primary"
              onClick={() => navigate("/teacher/courses/new")}
            >
              <Plus size={18} />
              <span>New Course</span>
            </button>
            <button
              className="dash-btn-secondary"
              onClick={() => navigate("/teacher/revenue")}
            >
              <Wallet size={16} />
              <span>Financials</span>
            </button>
            <button
              className="dash-btn-outline"
              onClick={() => navigate("/teacher/profile")}
            >
              <span>Public Profile</span>
            </button>
          </div>
        </div>

        {/* ================= KPI STATS GRID ================= */}
        <div className="dash-stats-grid">
          {/* TOTAL COURSES */}
          <div className="dash-stat-card">
            <div className="stat-top">
              <div className="stat-icon-box blue">
                <BookOpen size={22} />
              </div>
              <span className="stat-pill-trend">
                {publishedCount} Live
              </span>
            </div>
            <div className="stat-bottom">
              <span className="stat-number">{stats?.totalCourses ?? courses.length}</span>
              <span className="stat-title">Total Courses</span>
            </div>
            <div className="stat-footer-text">
              {draftCount > 0 ? `${draftCount} in draft mode` : "All courses published"}
            </div>
          </div>

          {/* TOTAL STUDENTS */}
          <div className="dash-stat-card">
            <div className="stat-top">
              <div className="stat-icon-box emerald">
                <Users size={22} />
              </div>
              <span className="stat-pill-trend positive">
                Active Enrolled
              </span>
            </div>
            <div className="stat-bottom">
              <span className="stat-number">{stats?.totalStudents ?? 0}</span>
              <span className="stat-title">Enrolled Students</span>
            </div>
            <div className="stat-footer-text">Across all published courses</div>
          </div>

          {/* TOTAL LECTURES */}
          <div className="dash-stat-card">
            <div className="stat-top">
              <div className="stat-icon-box purple">
                <Video size={22} />
              </div>
              <span className="stat-pill-trend">Video Lessons</span>
            </div>
            <div className="stat-bottom">
              <span className="stat-number">{stats?.totalLectures ?? 0}</span>
              <span className="stat-title">Lectures Created</span>
            </div>
            <div className="stat-footer-text">Structured curriculum content</div>
          </div>

          {/* TOTAL EARNINGS */}
          <div className="dash-stat-card">
            <div className="stat-top">
              <div className="stat-icon-box amber">
                <DollarSign size={22} />
              </div>
              <Link to="/teacher/revenue" className="stat-link-action">
                Withdraw <ArrowRight size={13} />
              </Link>
            </div>
            <div className="stat-bottom">
              <span className="stat-number">
                ${Number(stats?.totalEarnings ?? 0).toFixed(2)}
              </span>
              <span className="stat-title">Total Revenue</span>
            </div>
            <div className="stat-footer-text">
              Balance: ${Number(stats?.balance ?? 0).toFixed(2)} available
            </div>
          </div>
        </div>

        {/* ================= COURSE MANAGEMENT SECTION ================= */}
        <div className="dash-content-section">
          <div className="section-title-bar">
            <div className="title-left">
              <h2>Your Courses</h2>
              <span className="course-counter">{courses.length} Total</span>
            </div>

            <div className="title-controls">
              {/* Search */}
              <div className="dash-search-input-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search your courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Status filter tabs */}
              <div className="status-filter-pills">
                <button
                  className={statusFilter === "ALL" ? "active" : ""}
                  onClick={() => setStatusFilter("ALL")}
                >
                  All ({courses.length})
                </button>
                <button
                  className={statusFilter === "PUBLISHED" ? "active" : ""}
                  onClick={() => setStatusFilter("PUBLISHED")}
                >
                  Published ({publishedCount})
                </button>
                <button
                  className={statusFilter === "DRAFT" ? "active" : ""}
                  onClick={() => setStatusFilter("DRAFT")}
                >
                  Drafts ({draftCount})
                </button>
              </div>

              <button
                className="dash-btn-outline-small"
                onClick={() => navigate("/teacher/courses")}
              >
                Manage All
              </button>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="dash-empty-courses">
              <BookOpen size={42} className="empty-icon" />
              <h3>
                {courses.length === 0
                  ? "You haven't created any courses yet"
                  : "No courses match your filter"}
              </h3>
              <p>
                {courses.length === 0
                  ? "Start by publishing your first course to reach thousands of learners on EduSphere."
                  : "Try clearing your search query or switching tabs."}
              </p>
              {courses.length === 0 && (
                <button
                  className="dash-btn-primary"
                  onClick={() => navigate("/teacher/courses/new")}
                >
                  <Plus size={16} />
                  <span>Create Your First Course</span>
                </button>
              )}
            </div>
          ) : (
            <div className="dash-courses-grid">
              {filteredCourses.map((course) => {
                const cId = course.courseId || course.id;
                const isFree = Number(course.price) === 0;

                return (
                  <div key={cId} className="dash-course-card">
                    <div className="dash-course-thumb">
                      <img
                        src={getCourseImage(course)}
                        alt={course.title}
                        className="dash-course-thumb-img"
                        loading="lazy"
                        onError={(e) => handleCourseImageError(e, course.category)}
                      />
                    </div>
                    <div className="course-card-top-row">
                      <span className="course-cat-tag">
                        {course.category || "General"}
                      </span>
                      <span
                        className={`course-status-pill ${
                          course.published ? "published" : "draft"
                        }`}
                      >
                        {course.published ? (
                          <>
                            <CheckCircle size={12} />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <Clock size={12} />
                            <span>Draft</span>
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="course-card-title">{course.title}</h3>

                    <div className="course-metrics-row">
                      <div className="metric-chip">
                        <Video size={14} />
                        <span>{course.lecturesCount ?? course.lectures_count ?? 0} lectures</span>
                      </div>
                      <div className="metric-chip">
                        <Users size={14} />
                        <span>{course.studentsCount ?? 0} students</span>
                      </div>
                      <div className="metric-chip price">
                        {isFree ? "Free" : `$${Number(course.price).toFixed(2)}`}
                      </div>
                    </div>

                    <div className="course-card-actions">
                      <button
                        className="action-btn-primary"
                        onClick={() => navigate(`/teacher/courses/${cId}/lectures`)}
                        title="Add and manage video lectures"
                      >
                        <Video size={14} />
                        <span>Lectures</span>
                      </button>

                      <button
                        className="action-btn-secondary"
                        onClick={() => navigate(`/teacher/courses/${cId}/quiz`)}
                        title="Manage course quiz and pass score"
                      >
                        <FileQuestion size={14} />
                        <span>Quiz</span>
                      </button>

                      <button
                        className="action-btn-secondary"
                        onClick={() => navigate(`/teacher/courses?edit=${cId}`)}
                        title="Edit course details"
                      >
                        <Edit size={14} />
                        <span>Edit</span>
                      </button>

                      <Link
                        to={`/courses/${cId}`}
                        className="action-btn-icon"
                        title="View Public Course Page"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink size={14} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ================= INSTRUCTOR QUICK TOOLKIT ================= */}
        <div className="dash-toolkit-grid">
          <div
            className="toolkit-card"
            onClick={() => navigate("/teacher/courses/new")}
          >
            <div className="toolkit-icon blue">
              <Plus size={20} />
            </div>
            <div className="toolkit-text">
              <h4>Create New Course</h4>
              <p>Draft title, description, category, and pricing.</p>
            </div>
            <ArrowRight size={16} className="toolkit-arrow" />
          </div>

          <div
            className="toolkit-card"
            onClick={() => navigate("/teacher/courses")}
          >
            <div className="toolkit-icon purple">
              <Layers size={20} />
            </div>
            <div className="toolkit-text">
              <h4>Curriculum & Lectures</h4>
              <p>Reorder video chapters and configure assignments.</p>
            </div>
            <ArrowRight size={16} className="toolkit-arrow" />
          </div>

          <div
            className="toolkit-card"
            onClick={() => navigate("/teacher/revenue")}
          >
            <div className="toolkit-icon emerald">
              <DollarSign size={20} />
            </div>
            <div className="toolkit-text">
              <h4>Earnings & Payouts</h4>
              <p>Request withdrawals and view transaction history.</p>
            </div>
            <ArrowRight size={16} className="toolkit-arrow" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
