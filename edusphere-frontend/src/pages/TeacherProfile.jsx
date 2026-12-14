import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Briefcase,
  BookOpen,
  Users,
  Star,
  Award,
  Globe,
  Linkedin,
  Github,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Trash2,
  Plus,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getMyTeacherProfile,
  getTeacherProfile,
  updateTeacherProfile,
  getMyTeacherEducations,
  addTeacherEducation,
  updateTeacherEducation,
  deleteTeacherEducation,
  getMyTeacherExperiences,
  addTeacherExperience,
  updateTeacherExperience,
  deleteTeacherExperience,
} from "../api/teacherApi";
import { getMyCourses } from "../api/teacherCourseApi";
import api from "../api/api";
import EditTeacherProfileModal from "../components/teacher/EditTeacherProfileModal";
import EducationModal from "../components/teacher/EducationModal";
import ExperienceModal from "../components/teacher/ExperienceModal";
import "./TeacherProfile.css";

const TeacherProfile = () => {
  const { teacherId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Determine if viewing own profile
  const isSelf = !teacherId || String(teacherId) === String(user?.id);
  const canEdit = isSelf && (user?.role === "TEACHER" || user?.role === "ADMIN");

  const [profile, setProfile] = useState(null);
  const [educations, setEducations] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showEduModal, setShowEduModal] = useState(false);
  const [showExpModal, setShowExpModal] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);
  const [editingExperience, setEditingExperience] = useState(null);

  const deduplicateExperiences = (list) => {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list.filter((exp) => {
      const desig = (exp.designation || exp.title || "").trim().toLowerCase();
      const comp = (exp.company || "").trim().toLowerCase();
      const key = `${desig}|${comp}`;
      if (!desig && !comp) return false;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const deduplicateEducations = (list) => {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list.filter((edu) => {
      const deg = (edu.degree || "").trim().toLowerCase();
      const inst = (edu.institution || "").trim().toLowerCase();
      const key = `${deg}|${inst}`;
      if (!deg && !inst) return false;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const loadData = async () => {
    setLoading(true);
    try {
      if (isSelf) {
        // Logged-in teacher
        const [profileRes, eduRes, expRes, coursesRes] = await Promise.all([
          getMyTeacherProfile(),
          getMyTeacherEducations().catch(() => ({ data: [] })),
          getMyTeacherExperiences().catch(() => ({ data: [] })),
          getMyCourses().catch(() => ({ data: [] })),
        ]);

        setProfile(profileRes.data);
        setEducations(deduplicateEducations(eduRes.data || []));
        setExperiences(deduplicateExperiences(expRes.data || []));
        setCourses(coursesRes.data || []);
      } else {
        // Public instructor view
        const profileRes = await getTeacherProfile(teacherId);
        setProfile(profileRes.data);
        setEducations(deduplicateEducations(profileRes.data.educations || []));
        setExperiences(deduplicateExperiences(profileRes.data.experiences || []));

        // Fetch public courses taught by this teacher
        try {
          const coursesRes = await api.get(`/courses?teacher=${teacherId}&size=20`);
          const items = coursesRes.data?.content || coursesRes.data || [];
          setCourses(items);
        } catch (e) {
          console.warn("Could not load public teacher courses", e);
        }
      }
    } catch (err) {
      console.error("Failed to load teacher profile", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [teacherId, user]);

  const handleDeleteEducation = async (id) => {
    if (!window.confirm("Are you sure you want to delete this education entry?")) return;
    try {
      await deleteTeacherEducation(id);
      setEducations((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert("Failed to delete education entry");
    }
  };

  const handleDeleteExperience = async (id) => {
    if (!window.confirm("Are you sure you want to delete this experience entry?")) return;
    try {
      await deleteTeacherExperience(id);
      setExperiences((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert("Failed to delete experience entry");
    }
  };

  if (loading) {
    return (
      <div className="teacher-profile-page">
        <div className="teacher-profile-loading">
          <div className="t-spinner"></div>
          <p>Loading instructor portfolio...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="teacher-profile-page">
        <div className="teacher-not-found-card">
          <h2>Instructor Not Found</h2>
          <p>The instructor you are looking for does not exist or may have been deactivated.</p>
          <button className="t-btn-primary" onClick={() => navigate("/mentors")}>
            Browse Instructors & Mentors
          </button>
        </div>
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
    : "T";

  const headlineText =
    profile.workingField || profile.working_field || profile.headline || "EduSphere Instructor & Mentor";

  const expYears = Number(
    profile.experienceYears ||
    profile.years_of_experience ||
    profile.yearsOfExperience ||
    (experiences && experiences.length > 0 ? experiences.length * 2 : 0)
  );

  return (
    <div className="teacher-profile-page">
      <div className="teacher-profile-container">
        {/* ================= HERO PROFILE CARD ================= */}
        <div className="t-hero-card">
          <div className="t-hero-backdrop"></div>
          <div className="t-hero-content">
            <div className="t-avatar-wrapper">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="t-avatar-img" />
              ) : (
                <div className="t-avatar-text">{userInitials}</div>
              )}
              <span className="t-status-badge" title="Verified Instructor"></span>
            </div>

            <div className="t-hero-info">
              <div className="t-name-row">
                <h1 className="t-user-name">{profile.name}</h1>
                <span className="t-role-badge">
                  <ShieldCheck size={14} />
                  <span>Instructor</span>
                </span>
                <span className="t-exp-badge">
                  <Award size={14} />
                  <span>{expYears > 0 ? `${expYears}+ Years Exp` : "Verified Mentor"}</span>
                </span>
              </div>

              <p className="t-headline">{headlineText}</p>

              <div className="t-meta-row">
                {profile.email && (
                  <div className="t-meta-item">
                    <Mail size={14} />
                    <span>{profile.email}</span>
                  </div>
                )}
                {profile.phone && (
                  <div className="t-meta-item">
                    <Phone size={14} />
                    <span>{profile.phone}</span>
                  </div>
                )}
                {profile.location && (
                  <div className="t-meta-item">
                    <MapPin size={14} />
                    <span>{profile.location}</span>
                  </div>
                )}
              </div>

              {/* Social / Portfolio Links */}
              <div className="t-social-links">
                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="t-social-chip linkedin"
                  >
                    <Linkedin size={14} />
                    <span>LinkedIn</span>
                  </a>
                )}
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="t-social-chip website"
                  >
                    <Globe size={14} />
                    <span>Website</span>
                  </a>
                )}
                {profile.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="t-social-chip github"
                  >
                    <Github size={14} />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>

            {canEdit && (
              <div className="t-hero-actions">
                <button
                  className="t-edit-profile-btn"
                  onClick={() => setShowEditProfile(true)}
                >
                  <Edit size={16} />
                  <span>Edit Profile</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div className="t-stats-bar">
            <div className="t-stat-unit">
              <span className="t-stat-val">{courses.length}</span>
              <span className="t-stat-lbl">Courses Taught</span>
            </div>
            <div className="t-stat-divider"></div>
            <div className="t-stat-unit">
              <span className="t-stat-val">{profile.studentsCount ?? 0}</span>
              <span className="t-stat-lbl">Students Enrolled</span>
            </div>
            <div className="t-stat-divider"></div>
            <div className="t-stat-unit">
              <span className="t-stat-val rating-val">
                <Star size={16} fill="currentColor" />
                <span>{profile.rating ?? 4.9}</span>
              </span>
              <span className="t-stat-lbl">Instructor Rating</span>
            </div>
          </div>
        </div>

        {/* ================= MAIN CONTENT GRID ================= */}
        <div className="t-profile-grid">
          {/* LEFT COLUMN: ABOUT & COURSES */}
          <div className="t-grid-col">
            {/* ABOUT */}
            <div className="t-card">
              <div className="t-card-header">
                <div className="t-header-left">
                  <Sparkles size={18} className="t-header-icon" />
                  <h3>About Instructor</h3>
                </div>
              </div>
              <div className="t-card-body">
                {profile.bio ? (
                  <p className="t-bio-text">{profile.bio}</p>
                ) : (
                  <div className="t-empty-prompt">
                    <p>No biography provided yet.</p>
                    {canEdit && (
                      <button
                        className="t-action-link"
                        onClick={() => setShowEditProfile(true)}
                      >
                        + Add a bio and credentials
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* COURSES SECTION */}
            <div className="t-card">
              <div className="t-card-header">
                <div className="t-header-left">
                  <BookOpen size={18} className="t-header-icon" />
                  <h3>Courses ({courses.length})</h3>
                </div>
                {canEdit && (
                  <Link to="/teacher/courses/new" className="t-add-btn">
                    <Plus size={15} />
                    <span>Create Course</span>
                  </Link>
                )}
              </div>

              <div className="t-card-body">
                {courses.length === 0 ? (
                  <div className="t-empty-state">
                    <BookOpen size={36} className="t-empty-icon" />
                    <h4>No courses published yet</h4>
                    <p>Courses created by this instructor will be featured here.</p>
                    {canEdit && (
                      <Link to="/teacher/courses/new" className="t-btn-primary">
                        <Plus size={16} />
                        <span>Create Your First Course</span>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="t-courses-list">
                    {courses.map((course) => {
                      const cId = course.courseId || course.id;
                      const isFree = Number(course.price) === 0;

                      return (
                        <div key={cId} className="t-course-item-card">
                          <div className="t-course-info">
                            <span className="t-course-cat">
                              {course.category || "General"}
                            </span>
                            <h4 className="t-course-title">{course.title}</h4>
                            <div className="t-course-meta">
                              <span>
                                {course.lecturesCount ?? course.lectures_count ?? 0} lectures
                              </span>
                              <span>•</span>
                              <span className="price-tag">
                                {isFree ? "Free" : `$${Number(course.price).toFixed(2)}`}
                              </span>
                            </div>
                          </div>

                          <div className="t-course-actions">
                            <Link
                              to={`/course/${cId}`}
                              className="t-view-course-btn"
                            >
                              <span>View</span>
                              <ExternalLink size={13} />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: EXPERIENCE & EDUCATION */}
          <div className="t-grid-col">
            {/* EXPERIENCE */}
            <div className="t-card">
              <div className="t-card-header">
                <div className="t-header-left">
                  <Briefcase size={18} className="t-header-icon" />
                  <h3>Professional Experience</h3>
                  <span className="t-count-badge">{experiences.length}</span>
                </div>
                {canEdit && (
                  <button
                    className="t-add-btn"
                    onClick={() => {
                      setEditingExperience(null);
                      setShowExpModal(true);
                    }}
                  >
                    <Plus size={15} />
                    <span>Add</span>
                  </button>
                )}
              </div>

              <div className="t-card-body">
                {experiences.length === 0 ? (
                  <div className="t-empty-state">
                    <Briefcase size={36} className="t-empty-icon" />
                    <h4>No experience records added</h4>
                    <p>Highlight past companies, leadership roles, and technical tenure.</p>
                    {canEdit && (
                      <button
                        className="t-btn-primary"
                        onClick={() => {
                          setEditingExperience(null);
                          setShowExpModal(true);
                        }}
                      >
                        <Plus size={16} />
                        <span>Add Experience</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="t-timeline">
                    {experiences.map((exp) => {
                      const desig = exp.designation || exp.title || "Role";
                      const comp = exp.company || "Organization";
                      const start = exp.startDate || exp.start_date || "";
                      const end = exp.endDate || exp.end_date || "Present";
                      const dateSpan = exp.duration || (start ? `${start} – ${end}` : "");

                      return (
                        <div key={exp.id} className="t-timeline-card">
                          <div className="t-timeline-icon-box blue">
                            <Briefcase size={16} />
                          </div>

                          <div className="t-timeline-content">
                            <div className="t-timeline-header">
                              <h4 className="t-item-title">{desig}</h4>
                              {canEdit && (
                                <div className="t-item-actions">
                                  <button
                                    className="t-icon-action"
                                    onClick={() => {
                                      setEditingExperience(exp);
                                      setShowExpModal(true);
                                    }}
                                    title="Edit experience"
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    className="t-icon-action delete"
                                    onClick={() => handleDeleteExperience(exp.id)}
                                    title="Delete experience"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              )}
                            </div>

                            <p className="t-item-subtitle">{comp}</p>
                            {dateSpan && (
                              <div className="t-item-dates">
                                <Calendar size={13} />
                                <span>{dateSpan}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* EDUCATION */}
            <div className="t-card">
              <div className="t-card-header">
                <div className="t-header-left">
                  <GraduationCap size={18} className="t-header-icon" />
                  <h3>Education & Credentials</h3>
                  <span className="t-count-badge">{educations.length}</span>
                </div>
                {canEdit && (
                  <button
                    className="t-add-btn"
                    onClick={() => {
                      setEditingEducation(null);
                      setShowEduModal(true);
                    }}
                  >
                    <Plus size={15} />
                    <span>Add</span>
                  </button>
                )}
              </div>

              <div className="t-card-body">
                {educations.length === 0 ? (
                  <div className="t-empty-state">
                    <GraduationCap size={36} className="t-empty-icon" />
                    <h4>No academic credentials added</h4>
                    <p>Share university degrees, research positions, or diplomas.</p>
                    {canEdit && (
                      <button
                        className="t-btn-primary"
                        onClick={() => {
                          setEditingEducation(null);
                          setShowEduModal(true);
                        }}
                      >
                        <Plus size={16} />
                        <span>Add Education</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="t-timeline">
                    {educations.map((edu) => {
                      const deg = edu.degree || "Degree";
                      const inst = edu.institution || "University";
                      const start = edu.startDate || edu.start_date || "";
                      const end = edu.endDate || edu.end_date || (edu.year ? String(edu.year) : "Present");
                      const dateSpan = start ? `${start} – ${end}` : end;

                      return (
                        <div key={edu.id} className="t-timeline-card">
                          <div className="t-timeline-icon-box purple">
                            <GraduationCap size={16} />
                          </div>

                          <div className="t-timeline-content">
                            <div className="t-timeline-header">
                              <h4 className="t-item-title">{deg}</h4>
                              {canEdit && (
                                <div className="t-item-actions">
                                  <button
                                    className="t-icon-action"
                                    onClick={() => {
                                      setEditingEducation(edu);
                                      setShowEduModal(true);
                                    }}
                                    title="Edit education"
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    className="t-icon-action delete"
                                    onClick={() => handleDeleteEducation(edu.id)}
                                    title="Delete education"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              )}
                            </div>

                            <p className="t-item-subtitle">{inst}</p>
                            {edu.major && <p className="t-item-major">{edu.major}</p>}

                            {dateSpan && (
                              <div className="t-item-dates">
                                <Calendar size={13} />
                                <span>{dateSpan}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MODALS ================= */}
      {showEditProfile && (
        <EditTeacherProfileModal
          profile={profile}
          onClose={() => setShowEditProfile(false)}
          onSave={async (data) => {
            const res = await updateTeacherProfile(data);
            setProfile(res.data);
          }}
        />
      )}

      {showEduModal && (
        <EducationModal
          initialData={editingEducation}
          onClose={() => {
            setShowEduModal(false);
            setEditingEducation(null);
          }}
          onSave={async (data) => {
            if (editingEducation) {
              const res = await updateTeacherEducation(editingEducation.id, data);
              setEducations((prev) =>
                prev.map((e) => (e.id === editingEducation.id ? res.data : e))
              );
            } else {
              const res = await addTeacherEducation(data);
              setEducations((prev) => [...prev, res.data]);
            }
            setShowEduModal(false);
            setEditingEducation(null);
          }}
        />
      )}

      {showExpModal && (
        <ExperienceModal
          initialData={editingExperience}
          onClose={() => {
            setShowExpModal(false);
            setEditingExperience(null);
          }}
          onSave={async (data) => {
            if (editingExperience) {
              const res = await updateTeacherExperience(editingExperience.id, data);
              setExperiences((prev) =>
                prev.map((e) => (e.id === editingExperience.id ? res.data : e))
              );
            } else {
              const res = await addTeacherExperience(data);
              setExperiences((prev) => [...prev, res.data]);
            }
            setShowExpModal(false);
            setEditingExperience(null);
          }}
        />
      )}
    </div>
  );
};

export default TeacherProfile;
