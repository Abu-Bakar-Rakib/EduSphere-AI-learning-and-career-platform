import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { fetchMentors } from "../api/mentorsApi";
import {
  Star,
  BookOpen,
  Users,
  Award,
  ShieldCheck,
  ArrowRight,
  Building2,
  RotateCcw,
} from "lucide-react";
import "./Mentors.css";

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)",
  "linear-gradient(135deg, #059669 0%, #10b981 100%)",
  "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
  "linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)",
  "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
];

const getDomainMeta = (field = "", skills = []) => {
  const text = (field + " " + skills.join(" ")).toLowerCase();
  if (
    text.includes("ai") ||
    text.includes("machine learning") ||
    text.includes("deep learning") ||
    text.includes("vision") ||
    text.includes("nlp")
  ) {
    return { key: "ai", tag: "AI & Machine Learning", color: "purple" };
  }
  if (
    text.includes("cloud") ||
    text.includes("devops") ||
    text.includes("aws") ||
    text.includes("docker") ||
    text.includes("kubernetes")
  ) {
    return { key: "cloud", tag: "Cloud & DevOps", color: "emerald" };
  }
  if (
    text.includes("cyber") ||
    text.includes("security") ||
    text.includes("hacking") ||
    text.includes("cryptography")
  ) {
    return { key: "security", tag: "Cybersecurity", color: "rose" };
  }
  if (
    text.includes("data") ||
    text.includes("analytics") ||
    text.includes("pandas") ||
    text.includes("sql") ||
    text.includes("spark")
  ) {
    return { key: "data", tag: "Data & Analytics", color: "amber" };
  }
  if (
    text.includes("architecture") ||
    text.includes("system design") ||
    text.includes("systems")
  ) {
    return { key: "architecture", tag: "Software Architecture", color: "indigo" };
  }
  return { key: "web", tag: "Web & Full-Stack", color: "blue" };
};

const Mentors = () => {
  const navigate = useNavigate();
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadMentors = async () => {
      try {
        const data = await fetchMentors();
        const list = Array.isArray(data) ? data : data?.results || [];
        setMentors(list);
      } catch (err) {
        setError("Unable to load mentors. Please verify backend connection.");
        setMentors([]);
      } finally {
        setLoading(false);
      }
    };
    loadMentors();
  }, []);

  const sortedMentors = useMemo(() => {
    return [...mentors].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  }, [mentors]);

  if (loading) {
    return (
      <div className="mentors-page-wrap">
        <div className="mentors-loading-box">
          <div className="mentors-spinner"></div>
          <p>Connecting with verified industry mentors...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mentors-page-wrap">
        <div className="mentors-error-box">
          <h3>Unable to Load Mentors</h3>
          <p>{error}</p>
          <button className="mentors-btn-primary" onClick={() => window.location.reload()}>
            <RotateCcw size={15} />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mentors-page-wrap">
      {/* ================= HERO HEADER ================= */}
      <section className="mentors-hero">
        <h1 className="mentors-hero-title">
          Our Expert <span className="ed-text-gradient">Mentors</span>
        </h1>
      </section>

      {/* ================= MENTORS GRID ================= */}
      {sortedMentors.length > 0 ? (
        <div className="mentors-grid">
          {sortedMentors.map((mentor, index) => {
            const domainMeta = getDomainMeta(
              mentor.field || mentor.headline,
              mentor.skills || []
            );

            // Initials
            const initials = (mentor.name || "Teacher")
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase();

            const avatarBg = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];

            // Primary experience
            const primaryExp =
              mentor.experiences && mentor.experiences.length > 0
                ? mentor.experiences[0]
                : null;

            const companyLabel = primaryExp
              ? `${primaryExp.designation ? primaryExp.designation + " @ " : ""}${primaryExp.company}`
              : mentor.field || "EduSphere Mentor";

            const expYears = mentor.experienceYears || mentor.yearsOfExperience || 0;
            const coursesCount = mentor.courseCount || mentor.totalCourses || 0;
            const studentsCount = mentor.studentsCount || 0;
            const ratingVal = Number(mentor.rating || 4.9).toFixed(1);

            return (
              <div key={mentor.id} className="mentor-card">
                {/* Domain Pill + Rating Header */}
                <div className="card-top-row">
                  <span className={`domain-chip chip-${domainMeta.color}`}>
                    {domainMeta.tag}
                  </span>

                  <div className="mentor-rating" title={`${ratingVal} rating from verified students`}>
                    <Star size={13} fill="#f59e0b" color="#f59e0b" />
                    <span className="rating-num">{ratingVal}</span>
                    <span className="rating-cnt">({mentor.reviewsCount || 0})</span>
                  </div>
                </div>

                {/* Profile Header */}
                <div className="card-profile-row">
                  <div className="mentor-avatar-wrap">
                    {mentor.avatar ? (
                      <img
                        src={mentor.avatar}
                        alt={mentor.name}
                        className="mentor-avatar-img"
                      />
                    ) : (
                      <div
                        className="mentor-avatar-initials"
                        style={{ background: avatarBg }}
                      >
                        {initials}
                      </div>
                    )}
                    <span className="mentor-verified-badge" title="Verified Industry Mentor">
                      <ShieldCheck size={13} />
                    </span>
                  </div>

                  <div className="mentor-info">
                    <h3
                      className="mentor-name"
                      onClick={() => navigate(`/teacher/${mentor.id}`)}
                      title={mentor.name}
                    >
                      {mentor.name}
                    </h3>

                    <div className="mentor-company" title={companyLabel}>
                      <Building2 size={13} className="company-icon" />
                      <span>{companyLabel}</span>
                    </div>
                  </div>
                </div>

                {/* Key Metrics Strip */}
                <div className="mentor-metrics-strip">
                  <div className="metric-box">
                    <BookOpen size={15} className="metric-icon" />
                    <div className="metric-text">
                      <span className="metric-val">{coursesCount}</span>
                      <span className="metric-lbl">Courses</span>
                    </div>
                  </div>

                  <div className="metric-divider"></div>

                  <div className="metric-box">
                    <Users size={15} className="metric-icon" />
                    <div className="metric-text">
                      <span className="metric-val">{studentsCount}</span>
                      <span className="metric-lbl">Students</span>
                    </div>
                  </div>

                  <div className="metric-divider"></div>

                  <div className="metric-box">
                    <Award size={15} className="metric-icon" />
                    <div className="metric-text">
                      <span className="metric-val">{expYears}+</span>
                      <span className="metric-lbl">Yrs Exp</span>
                    </div>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="card-actions">
                  <button
                    className="btn-view-profile"
                    onClick={() => navigate(`/teacher/${mentor.id}`)}
                  >
                    <span>View Profile</span>
                    <ArrowRight size={15} />
                  </button>

                  {coursesCount > 0 && (
                    <button
                      className="btn-mentor-courses"
                      onClick={() =>
                        navigate(`/browse?search=${encodeURIComponent(mentor.name)}`)
                      }
                      title={`Browse ${coursesCount} courses by ${mentor.name}`}
                    >
                      <BookOpen size={14} />
                      <span>Courses</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mentors-empty-state">
          <h3>No Mentors Available</h3>
          <p>Check back soon for new instructors and industry experts.</p>
        </div>
      )}
    </div>
  );
};

export default Mentors;
