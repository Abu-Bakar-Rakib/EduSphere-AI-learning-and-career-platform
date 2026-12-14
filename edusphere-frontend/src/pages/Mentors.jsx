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
  Search,
  Sparkles,
  X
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
  const [searchTerm, setSearchTerm] = useState("");
  const [activeDomain, setActiveDomain] = useState("all");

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

  const enrichedMentors = useMemo(() => {
    return [...mentors]
      .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
      .map((m) => ({
        ...m,
        domainMeta: getDomainMeta(m.field || m.headline, m.skills || []),
      }));
  }, [mentors]);

  const domainFilters = useMemo(() => {
    const map = new Map();
    enrichedMentors.forEach((m) => {
      if (!map.has(m.domainMeta.key)) {
        map.set(m.domainMeta.key, m.domainMeta.tag);
      }
    });
    return Array.from(map.entries()).map(([key, tag]) => ({ key, tag }));
  }, [enrichedMentors]);

  const filteredMentors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enrichedMentors.filter((m) => {
      const matchesDomain = activeDomain === "all" || m.domainMeta.key === activeDomain;
      if (!matchesDomain) return false;
      if (!q) return true;
      const haystack = [
        m.name,
        m.field,
        m.headline,
        ...(m.skills || []),
        ...(m.experiences || []).map((e) => `${e.designation} ${e.company}`),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [enrichedMentors, activeDomain, searchTerm]);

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
        <div className="mentors-hero-badge">
          <Sparkles size={13} />
          <span>VERIFIED INDUSTRY FACULTY • {mentors.length} MENTORS</span>
        </div>
        <h1 className="mentors-hero-title">
          Learn From <span className="ed-text-gradient">Industry Builders</span>
        </h1>
        <p className="mentors-hero-subtitle">
          Connect with principal engineers, AI scientists, and cloud architects teaching real-world production systems.
        </p>

        {/* Search + Domain Filter Strip */}
        <div className="mentors-controls-bar">
          <div className="mentors-search-input">
            <Search size={16} className="m-search-icon" />
            <input
              type="text"
              placeholder="Search mentor, company, or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="m-search-clear"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="mentors-domain-pills">
            <button
              type="button"
              className={`m-domain-pill ${activeDomain === "all" ? "active" : ""}`}
              onClick={() => setActiveDomain("all")}
            >
              All ({mentors.length})
            </button>
            {domainFilters.map((d) => (
              <button
                type="button"
                key={d.key}
                className={`m-domain-pill ${activeDomain === d.key ? "active" : ""}`}
                onClick={() => setActiveDomain(d.key)}
              >
                {d.tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MENTORS GRID ================= */}
      {filteredMentors.length > 0 ? (
        <div className="mentors-grid">
          {filteredMentors.map((mentor, index) => {
            const { domainMeta } = mentor;

            const initials = (mentor.name || "Teacher")
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase();

            const avatarBg = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];

            const primaryExp =
              mentor.experiences && mentor.experiences.length > 0
                ? mentor.experiences[0]
                : null;

            const companyLabel = primaryExp
              ? `${primaryExp.designation ? primaryExp.designation + " @ " : ""}${primaryExp.company}`
              : mentor.headline || mentor.field || "EduSphere Mentor";

            const expYears = mentor.experienceYears || mentor.yearsOfExperience || 0;
            const coursesCount = mentor.courseCount || mentor.totalCourses || 0;
            const studentsCount = mentor.studentsCount || 0;
            const ratingVal = Number(mentor.rating || 4.9).toFixed(1);
            const skillsList = Array.isArray(mentor.skills) ? mentor.skills.slice(0, 3) : [];

            return (
              <article key={mentor.id} className="mentor-card">
                {/* Signature Banner Header */}
                <div className={`mentor-card-banner banner-${domainMeta.color}`}>
                  <span className={`domain-chip chip-${domainMeta.color}`}>
                    {domainMeta.tag}
                  </span>

                  <div className="mentor-rating" title={`${ratingVal} rating from verified students`}>
                    <Star size={12} fill="#f59e0b" color="#f59e0b" />
                    <span className="rating-num">{ratingVal}</span>
                    <span className="rating-cnt">({mentor.reviewsCount || 0})</span>
                  </div>
                </div>

                {/* Overlapping Squircle Avatar + Identity */}
                <div className="mentor-card-body">
                  <div className="mentor-avatar-row">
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
                        <ShieldCheck size={12} />
                      </span>
                    </div>

                    <div className="mentor-identity">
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

                  {/* Skill Tags (if present) */}
                  {skillsList.length > 0 && (
                    <div className="mentor-skills-row">
                      {skillsList.map((skill, idx) => (
                        <span key={idx} className="mentor-skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bento Metrics Grid */}
                  <div className="mentor-bento-metrics">
                    <div className="bento-metric">
                      <BookOpen size={14} className="metric-icon" />
                      <span className="metric-val">{coursesCount}</span>
                      <span className="metric-lbl">Courses</span>
                    </div>

                    <div className="bento-metric">
                      <Users size={14} className="metric-icon" />
                      <span className="metric-val">{studentsCount}</span>
                      <span className="metric-lbl">Students</span>
                    </div>

                    <div className="bento-metric">
                      <Award size={14} className="metric-icon" />
                      <span className="metric-val">{expYears}+</span>
                      <span className="metric-lbl">Yrs Exp</span>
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
                        <span>Courses ({coursesCount})</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mentors-empty-state">
          <h3>No Mentors Match Your Filter</h3>
          <p>Try clearing your search or selecting another specialty.</p>
          <button
            className="mentors-btn-primary"
            onClick={() => {
              setSearchTerm("");
              setActiveDomain("all");
            }}
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default Mentors;
