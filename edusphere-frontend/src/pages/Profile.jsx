import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Edit,
  GraduationCap,
  CheckCircle,
  CheckCircle2,
  Trash2,
  Download,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  BookOpen,
  Plus,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  PlayCircle,
  Layers,
  UserMinus,
} from "lucide-react";
import { downloadCertificate } from "../api/certificateApi";
import { downloadBlob } from "../utils/downloadFile";
import EditProfileModal from "../components/profile/EditProfileModal";
import CreateProfileForm from "../components/profile/CreateProfileForm";
import EducationModal from "../components/profile/EducationModal";
import { getStudentProfile, getCompletedCourses, getMyEnrollments, unenrollCourse } from "../api/studentApi";
import { getCourseImage, handleCourseImageError } from "../utils/courseImage";
import {
  getMyEducations,
  createEducation,
  updateEducation,
  deleteEducation,
} from "../api/educationApi";
import { useAuth } from "../context/AuthContext";
import api from "../api/api";
import ActivityHeatmap from "../components/gamification/ActivityHeatmap";
import BadgesShowcase from "../components/gamification/BadgesShowcase";
import AiSkillGapWidget from "../components/ai/AiSkillGapWidget";
import "./Profile.css";

const MOCK_PREVIEW = {
  profile: {
    name: "Abu Bakar Rakib",
    email: "rakibcdp@gmail.com",
    role: "STUDENT",
    bio: "AI/ML, Deep Learning & Computer Vision Enthusiast",
    phone: "01400334960",
    location: "Dhaka, Bangladesh",
  },
  enrollments: [
    { id: 9, courseId: 15, course_title: "Practical Ethical Hacking & Penetration Testing", course_category: "Cybersecurity", teacher_name: "Marcus Chen", progress_percentage: 45 },
    { id: 10, courseId: 8, course_title: "Generative AI & LLMs with LangChain & OpenAI", course_category: "AI & Machine Learning", teacher_name: "Dr. Alex Rivera", progress_percentage: 60 },
    { id: 11, courseId: 14, course_title: "Modern CSS Architecture, Tailwind CSS & Framer Motion", course_category: "Web & Full-Stack", teacher_name: "Prof. Jane Smith", progress_percentage: 20 },
  ],
  completedCourses: [
    { id: 1, courseId: 1, courseTitle: "Full-Stack React & Python Masterclass", completedAt: "Nov 18, 2026", progress: 100 }
  ],
  educations: [
    { id: 1, type: "Bachelor of Science", degree: "B.Sc. in Computer Science & Engineering", instituteName: "University of Dhaka", department: "Computer Science & Engineering", startYear: "2022", endYear: "2026", gpa: "3.88" }
  ]
};

const Profile = () => {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();

  const isPreview = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("preview");

  const [profile, setProfile] = useState(() => (isPreview ? MOCK_PREVIEW.profile : null));
  const [enrollments, setEnrollments] = useState(() => (isPreview ? MOCK_PREVIEW.enrollments : []));
  const [completedCourses, setCompletedCourses] = useState(() => (isPreview ? MOCK_PREVIEW.completedCourses : []));
  const [educations, setEducations] = useState(() => (isPreview ? MOCK_PREVIEW.educations : []));
  const [loading, setLoading] = useState(() => !isPreview);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "learning" | "certificates" | "education" | "about"

  const [showEdit, setShowEdit] = useState(false);
  const [showEduModal, setShowEduModal] = useState(false);
  const [selectedEdu, setSelectedEdu] = useState(null);
  const [downloadingCertId, setDownloadingCertId] = useState(null);
  const [gamification, setGamification] = useState(null);

  const loadProfileData = async () => {
    if (isPreview) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const profileRes = await getStudentProfile();
      setProfile(profileRes.data);
    } catch (err) {
      console.warn("Could not load student profile", err);
      if (authUser) {
        setProfile({
          name: authUser.name,
          email: authUser.email,
          role: authUser.role || "STUDENT",
          bio: "",
          phone: "",
          location: "",
        });
      } else {
        setProfile(null);
      }
    } finally {
      setLoading(false);
    }

    // Fetch enrollments non-blockingly
    try {
      const enrollRes = await getMyEnrollments();
      setEnrollments(Array.isArray(enrollRes.data) ? enrollRes.data : []);
    } catch (err) {
      console.warn("Could not load enrollments", err);
      setEnrollments([]);
    }

    // Fetch completed courses non-blockingly
    try {
      const courseRes = await getCompletedCourses();
      setCompletedCourses(courseRes.data || []);
    } catch (err) {
      console.warn("Could not load completed courses", err);
      setCompletedCourses([]);
    }

    // Fetch educations non-blockingly
    try {
      const eduRes = await getMyEducations();
      const eduData = Array.isArray(eduRes.data)
        ? eduRes.data
        : eduRes.data?.educations || [];
      setEducations(eduData);
    } catch (err) {
      console.warn("Could not load educations", err);
      setEducations([]);
    }

    // Fetch gamification & retention summary
    try {
      const gRes = await api.get("/student/gamification/summary");
      setGamification(gRes.data);
    } catch (err) {
      console.warn("Could not load gamification summary", err);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, [authUser]);

  const handleDownloadCertificate = async (courseId, courseTitle) => {
    try {
      setDownloadingCertId(courseId);
      const res = await downloadCertificate(courseId);
      downloadBlob(res.data, `${courseTitle || "Course"}-certificate.pdf`);
    } catch (err) {
      console.error("Certificate download error:", err);
      alert("Failed to download certificate. Please ensure the course is completed.");
    } finally {
      setDownloadingCertId(null);
    }
  };

  const handleDeleteEducation = async (id) => {
    if (!window.confirm("Are you sure you want to delete this education entry?")) {
      return;
    }
    try {
      await deleteEducation(id);
      setEducations((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error("Delete education error:", err);
      alert("Failed to delete education entry.");
    }
  };

  const [unenrollingId, setUnenrollingId] = useState(null);

  const handleUnenroll = async (courseId, courseTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to unenroll from "${courseTitle || "this course"}"? Your progress will be removed.`
    );
    if (!confirmed) return;

    try {
      setUnenrollingId(courseId);
      await unenrollCourse(courseId);
      setEnrollments((prev) =>
        prev.filter((e) => (e.courseId || e.course || e.id) !== courseId && e.id !== courseId)
      );
    } catch (err) {
      console.error("Unenroll error:", err);
      if (isPreview) {
        setEnrollments((prev) =>
          prev.filter((e) => (e.courseId || e.course || e.id) !== courseId && e.id !== courseId)
        );
        return;
      }
      alert(err.response?.data?.error || "Failed to unenroll from course.");
    } finally {
      setUnenrollingId(null);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading-state">
          <div className="loading-spinner"></div>
          <p>Loading your student dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <CreateProfileForm onSuccess={setProfile} />
      </div>
    );
  }

  const userInitials = profile.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "ST";

  const userRole = profile.role || authUser?.role || "STUDENT";

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* ================= HERO PROFILE BANNER ================= */}
        <div className="profile-hero-card">
          <div className="profile-hero-backdrop">
            <div className="profile-hero-decor"></div>
          </div>
          <div className="profile-hero-content">
            <div className="profile-avatar-wrapper">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="profile-avatar-img" />
              ) : (
                <div className="profile-avatar-text">{userInitials}</div>
              )}
              <span className="profile-status-badge" title="Active Student Account"></span>
            </div>

            <div className="profile-main-meta">
              <div className="profile-name-row">
                <h1 className="profile-user-name">{profile.name}</h1>
                <span className="profile-role-pill">
                  <ShieldCheck size={14} />
                  <span>{userRole === "TEACHER" ? "Instructor" : userRole === "ADMIN" ? "Administrator" : "Student"}</span>
                </span>
              </div>

              <div className="profile-chips-row">
                {profile.email && (
                  <div className="meta-chip">
                    <Mail size={13} />
                    <span>{profile.email}</span>
                  </div>
                )}
                {profile.phone && (
                  <div className="meta-chip">
                    <Phone size={13} />
                    <span>{profile.phone}</span>
                  </div>
                )}
                {profile.location && (
                  <div className="meta-chip">
                    <MapPin size={13} />
                    <span>{profile.location}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="profile-hero-actions">
              <button
                type="button"
                className="profile-edit-button"
                onClick={() => setShowEdit(true)}
                title="Edit profile information"
              >
                <Edit size={15} />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          {/* ================= HIGH-PRECISION 4-METRIC STATS BAR ================= */}
          <div className="profile-stats-grid">
            <div className="profile-stat-card" onClick={() => setActiveTab("learning")}>
              <div className="profile-stat-card-icon icon-blue">
                <BookOpen size={18} />
              </div>
              <div className="profile-stat-card-info">
                <span className="profile-stat-card-value">{enrollments.length}</span>
                <span className="profile-stat-card-label">Enrolled Courses</span>
              </div>
            </div>

            <div className="profile-stat-card" onClick={() => setActiveTab("certificates")}>
              <div className="profile-stat-card-icon icon-emerald">
                <CheckCircle2 size={18} />
              </div>
              <div className="profile-stat-card-info">
                <span className="profile-stat-card-value">{completedCourses.length}</span>
                <span className="profile-stat-card-label">Completed Courses</span>
              </div>
            </div>

            <div className="profile-stat-card" onClick={() => setActiveTab("certificates")}>
              <div className="profile-stat-card-icon icon-purple">
                <Award size={18} />
              </div>
              <div className="profile-stat-card-info">
                <span className="profile-stat-card-value">{completedCourses.length}</span>
                <span className="profile-stat-card-label">Certificates Earned</span>
              </div>
            </div>

            <div className="profile-stat-card" onClick={() => setActiveTab("education")}>
              <div className="profile-stat-card-icon icon-amber">
                <GraduationCap size={18} />
              </div>
              <div className="profile-stat-card-info">
                <span className="profile-stat-card-value">{educations.length}</span>
                <span className="profile-stat-card-label">Academic Records</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= SEGMENTED DASHBOARD TABS ================= */}
        <div className="profile-tabs-bar">
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            <Layers size={15} />
            <span>All Overview</span>
          </button>
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "learning" ? "active" : ""}`}
            onClick={() => setActiveTab("learning")}
          >
            <BookOpen size={15} />
            <span>My Learning</span>
            <span className="tab-count-pill">{enrollments.length}</span>
          </button>
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "certificates" ? "active" : ""}`}
            onClick={() => setActiveTab("certificates")}
          >
            <Award size={15} />
            <span>Certificates</span>
            <span className="tab-count-pill">{completedCourses.length}</span>
          </button>
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "education" ? "active" : ""}`}
            onClick={() => setActiveTab("education")}
          >
            <GraduationCap size={15} />
            <span>Education</span>
            <span className="tab-count-pill">{educations.length}</span>
          </button>
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === "about" ? "active" : ""}`}
            onClick={() => setActiveTab("about")}
          >
            <Sparkles size={15} />
            <span>About Me</span>
          </button>
        </div>

        {/* ================= GAMIFICATION: ACTIVITY HEATMAP & BADGES ================= */}
        {gamification && activeTab === "all" && (
          <div className="profile-gamification-wrap">
            <ActivityHeatmap
              heatmapData={gamification.heatmap}
              currentStreak={gamification.currentStreak}
              longestStreak={gamification.longestStreak}
            />
            <BadgesShowcase
              badges={gamification.badges}
              unlockedCount={gamification.unlockedBadgesCount}
              totalCount={gamification.totalBadgesCount}
            />
          </div>
        )}

        {/* ================= AI SKILL-GAP & CAREER MATCHER ================= */}
        {activeTab === "all" && <AiSkillGapWidget />}


        {/* ================= MAIN CONTENT SECTION ================= */}
        <div className={`profile-grid ${activeTab !== "all" ? "single-column" : ""}`}>
          {/* LEFT / PRIMARY COLUMN */}
          {(activeTab === "all" || activeTab === "learning" || activeTab === "certificates") && (
            <div className="profile-grid-column">
              {/* --- MY ENROLLED COURSES --- */}
              {(activeTab === "all" || activeTab === "learning") && (
                <div className="profile-card">
                  <div className="card-header">
                    <div className="card-header-left">
                      <BookOpen size={18} className="card-header-icon" />
                      <h3>In-Progress Learning</h3>
                      <span className="count-badge">{enrollments.length}</span>
                    </div>
                    <Link to="/browse" className="card-header-link">
                      <span>Explore Catalog</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="card-body">
                    {enrollments.length === 0 ? (
                      <div className="profile-empty-state">
                        <BookOpen size={36} className="empty-icon" />
                        <p className="empty-title">No active enrollments</p>
                        <p className="empty-subtitle">
                          Browse our top technical tracks and start mastering practical skills today.
                        </p>
                        <Link to="/browse" className="empty-action-btn">
                          <BookOpen size={16} />
                          <span>Browse Courses</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="enrollment-courses-list">
                        {enrollments.map((item) => {
                          const cId = item.courseId || item.course;
                          const progress = Number(item.progress_percentage || 0);

                          return (
                            <div key={item.id} className="enrolled-course-item">
                              <div className="enrolled-course-thumb-box">
                                <img
                                  src={getCourseImage(item)}
                                  alt={item.course_title}
                                  className="enrolled-course-thumb-img"
                                  loading="lazy"
                                  onError={(e) => handleCourseImageError(e, item.course_category)}
                                />
                              </div>
                              <div className="enrolled-course-main">
                                <div className="enrolled-course-top">
                                  <div className="enrolled-course-meta">
                                    <span className="enrolled-course-cat">
                                      {item.course_category || "Technical Track"}
                                    </span>
                                    {item.teacher_name && (
                                      <span className="enrolled-course-teacher">
                                        Instructor: {item.teacher_name}
                                      </span>
                                    )}
                                  </div>
                                  <div className="enrolled-course-actions">
                                    <button
                                      type="button"
                                      className="unenroll-btn"
                                      onClick={() => handleUnenroll(cId, item.course_title)}
                                      disabled={unenrollingId === cId}
                                      title="Unenroll from this course"
                                    >
                                      <UserMinus size={13} />
                                      <span>{unenrollingId === cId ? "Unenrolling..." : "Unenroll"}</span>
                                    </button>
                                    <button
                                      type="button"
                                      className="resume-learning-btn"
                                      onClick={() => navigate(`/course/${cId}`)}
                                    >
                                      <PlayCircle size={14} />
                                      <span>Continue</span>
                                    </button>
                                  </div>
                                </div>
                                <h4 className="enrolled-course-title">{item.course_title}</h4>
                                <div className="enrolled-progress-wrapper">
                                  <div className="enrolled-progress-track">
                                    <div
                                      className="enrolled-progress-fill"
                                      style={{ width: `${progress}%` }}
                                    ></div>
                                  </div>
                                  <span className="enrolled-progress-text">
                                    {progress > 0 ? `${progress}% Completed` : "Just Started"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* --- COMPLETED COURSES & CERTIFICATES --- */}
              {(activeTab === "all" || activeTab === "certificates") && (
                <div className="profile-card">
                  <div className="card-header">
                    <div className="card-header-left">
                      <Award size={18} className="card-header-icon" />
                      <h3>Completed Courses & Certificates</h3>
                      <span className="count-badge">{completedCourses.length}</span>
                    </div>
                  </div>
                  <div className="card-body">
                    {completedCourses.length === 0 ? (
                      <div className="profile-empty-state">
                        <Award size={36} className="empty-icon" />
                        <p className="empty-title">No completed courses yet</p>
                        <p className="empty-subtitle">
                          Complete lectures and pass final assessments to earn verified PDF credentials.
                        </p>
                        <Link to="/browse" className="empty-action-btn">
                          <BookOpen size={16} />
                          <span>Explore Courses</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="completed-courses-list">
                        {completedCourses.map((c) => {
                          const cId = c.courseId || c.id;
                          const cTitle = c.courseTitle || c.title || "Course";
                          const isDownloading = downloadingCertId === cId;

                          return (
                            <div key={cId} className="completed-course-card">
                              <div className="completed-course-thumb-box">
                                <img
                                  src={getCourseImage(c)}
                                  alt={cTitle}
                                  className="completed-course-thumb-img"
                                  loading="lazy"
                                  onError={(e) => handleCourseImageError(e, c.category)}
                                />
                              </div>
                              <div className="completed-course-main">
                                <div className="course-card-top">
                                  <div className="completed-badge">
                                    <CheckCircle size={14} />
                                    <span>100% Completed</span>
                                  </div>
                                  <span className="completed-date">
                                    {c.completedAt || "Recently Verified"}
                                  </span>
                                </div>

                                <h4 className="completed-course-title">{cTitle}</h4>

                                <div className="completion-progress-wrapper">
                                  <div className="completion-progress-track">
                                    <div
                                      className="completion-progress-bar"
                                      style={{ width: `${c.progress || 100}%` }}
                                    ></div>
                                  </div>
                                  <span className="completion-percent">100%</span>
                                </div>

                                <div className="completed-course-footer">
                                  <button
                                    type="button"
                                    className="download-certificate-btn"
                                    disabled={isDownloading}
                                    onClick={() => handleDownloadCertificate(cId, cTitle)}
                                    title="Download verified PDF certificate"
                                  >
                                    <Download size={14} />
                                    <span>{isDownloading ? "Generating PDF..." : "Download Certificate"}</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="view-course-ref-btn"
                                    onClick={() => navigate(`/course/${cId}`)}
                                  >
                                    <span>Review Course</span>
                                    <ArrowRight size={13} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* RIGHT / SECONDARY COLUMN */}
          {(activeTab === "all" || activeTab === "education" || activeTab === "about") && (
            <div className="profile-grid-column">
              {/* --- EDUCATION & ACADEMIC CREDENTIALS --- */}
              {(activeTab === "all" || activeTab === "education") && (
                <div className="profile-card">
                  <div className="card-header">
                    <div className="card-header-left">
                      <GraduationCap size={18} className="card-header-icon" />
                      <h3>Academic Credentials</h3>
                      <span className="count-badge">{educations.length}</span>
                    </div>
                    <button
                      type="button"
                      className="add-inline-btn"
                      onClick={() => {
                        setSelectedEdu(null);
                        setShowEduModal(true);
                      }}
                      title="Add education record"
                    >
                      <Plus size={15} />
                      <span>Add Record</span>
                    </button>
                  </div>

                  <div className="card-body">
                    {educations.length === 0 ? (
                      <div className="profile-empty-state">
                        <GraduationCap size={36} className="empty-icon" />
                        <p className="empty-title">No education records added</p>
                        <p className="empty-subtitle">
                          Add your degrees, colleges, or schools to showcase your academic foundation.
                        </p>
                        <button
                          type="button"
                          className="empty-action-btn"
                          onClick={() => {
                            setSelectedEdu(null);
                            setShowEduModal(true);
                          }}
                        >
                          <Plus size={15} />
                          <span>Add Education</span>
                        </button>
                      </div>
                    ) : (
                      <div className="education-timeline">
                        {educations.map((edu) => {
                          const displayTitle = edu.type || edu.degree || "Degree";
                          const displayInst = edu.instituteName || edu.institution || "Institution";
                          const startYr = edu.startYear || edu.start_year || "";
                          const endYr =
                            edu.endYear || edu.end_year || (edu.year ? String(edu.year) : "Present");
                          const yearSpan = startYr ? `${startYr} – ${endYr}` : endYr;

                          return (
                            <div key={edu.id} className="education-item-card">
                              <div className="edu-icon-bubble">
                                <GraduationCap size={16} />
                              </div>

                              <div className="edu-item-content">
                                <div className="edu-item-header">
                                  <h4 className="edu-item-title">{displayTitle}</h4>
                                  <div className="edu-item-actions">
                                    <button
                                      type="button"
                                      className="action-icon-btn"
                                      title="Edit Record"
                                      onClick={() => {
                                        setSelectedEdu(edu);
                                        setShowEduModal(true);
                                      }}
                                    >
                                      <Edit size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      className="action-icon-btn delete-btn"
                                      title="Delete Record"
                                      onClick={() => handleDeleteEducation(edu.id)}
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>

                                <p className="edu-institution-name">{displayInst}</p>

                                {edu.department && (
                                  <p className="edu-dept-name">{edu.department}</p>
                                )}

                                <div className="edu-tags-row">
                                  {yearSpan && (
                                    <span className="edu-year-tag">
                                      <Calendar size={12} />
                                      <span>{yearSpan}</span>
                                    </span>
                                  )}
                                  {edu.gpa && (
                                    <span className="edu-gpa-tag">
                                      <Award size={12} />
                                      <span>GPA: {edu.gpa}</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* --- ABOUT & STUDENT DETAILS --- */}
              {(activeTab === "all" || activeTab === "about") && (
                <div className="profile-card profile-about-card">
                  <div className="card-header">
                    <div className="card-header-left">
                      <Sparkles size={18} className="card-header-icon" />
                      <h3>Student Profile</h3>
                    </div>
                  </div>
                  <div className="card-body">
                    {profile.bio ? (
                      <p className="profile-bio-text">{profile.bio}</p>
                    ) : (
                      <div className="profile-empty-bio">
                        <p>No bio added yet.</p>
                        <button
                          type="button"
                          className="text-action-btn"
                          onClick={() => setShowEdit(true)}
                        >
                          + Add a headline or academic interests
                        </button>
                      </div>
                    )}

                    <div className="profile-details-list">
                      <div className="detail-row">
                        <span className="detail-label">Full Name</span>
                        <span className="detail-value">{profile.name || "—"}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Email</span>
                        <span className="detail-value">{profile.email || "—"}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Phone</span>
                        <span className="detail-value">{profile.phone || "Not specified"}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Location</span>
                        <span className="detail-value">{profile.location || "Not specified"}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Account Role</span>
                        <span className="detail-value role-badge">{userRole}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= EDIT PROFILE MODAL ================= */}
      {showEdit && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEdit(false)}
          onUpdate={(updated) => setProfile(updated)}
        />
      )}

      {/* ================= EDUCATION MODAL ================= */}
      {showEduModal && (
        <EducationModal
          education={selectedEdu}
          data={selectedEdu}
          onClose={() => setShowEduModal(false)}
          onSave={async (formData) => {
            try {
              if (selectedEdu) {
                const res = await updateEducation(selectedEdu.id, formData);
                setEducations((prev) =>
                  prev.map((e) => (e.id === selectedEdu.id ? res.data : e))
                );
              } else {
                const res = await createEducation(formData);
                setEducations((prev) => [...prev, res.data]);
              }
              setShowEduModal(false);
            } catch (err) {
              console.error("Save education error:", err);
              alert("Failed to save education entry. Please try again.");
            }
          }}
        />
      )}
    </div>
  );
};

export default Profile;
