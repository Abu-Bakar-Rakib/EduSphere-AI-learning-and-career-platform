import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Star,
  RefreshCw,
  ChevronDown
} from "lucide-react";
import { getSkillGapAnalysis } from "../../api/aiApi";
import "./AiSkillGapWidget.css";

const AVAILABLE_ROLES = [
  "Full-Stack Engineer",
  "Python Backend Architect",
  "Frontend UI/UX Specialist",
  "AI & Machine Learning Engineer",
  "DevOps & Cloud Engineer",
];

const AiSkillGapWidget = () => {
  const [selectedRole, setSelectedRole] = useState(AVAILABLE_ROLES[0]);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchAnalysis(selectedRole);
  }, [selectedRole]);

  const fetchAnalysis = async (role) => {
    setLoading(true);
    try {
      const res = await getSkillGapAnalysis({ targetRole: role });
      setData(res);
    } catch (err) {
      console.error("Failed to fetch skill gap analysis", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-skillgap-card">
      <div className="ai-skillgap-header">
        <div className="ai-skillgap-title-group">
          <div className="ai-skillgap-icon-badge">
            <Compass size={17} />
          </div>
          <div className="ai-skillgap-headings">
            <div className="ai-title-row">
              <h3>AI Skill-Gap & Career Matcher</h3>
              {data && (
                <span className="ai-readiness-chip">
                  {data.readinessPercentage}% Match
                </span>
              )}
            </div>
            <p>Benchmark your skills against target roles & view custom learning roadmaps</p>
          </div>
        </div>

        <div className="ai-role-picker">
          <label>Target Role:</label>
          <div className="ai-select-wrap">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              disabled={loading}
              className="ai-role-select"
            >
              {AVAILABLE_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="ai-select-chevron" />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="ai-skillgap-loading">
          <RefreshCw size={18} className="spin" />
          <span>Auditing your skills & course completions against {selectedRole}...</span>
        </div>
      ) : data ? (
        <div className="ai-skillgap-body">
          {/* Concise Progress Bar & Readiness Row */}
          <div className="ai-readiness-strip">
            <div className="readiness-bar-track">
              <div
                className="readiness-bar-fill"
                style={{ width: `${data.readinessPercentage}%` }}
              ></div>
            </div>
            <div className="readiness-meta-row">
              <span className="readiness-label">
                Readiness Score: <strong>{data.readinessPercentage}%</strong>
              </span>
              <span className="readiness-estimate">
                ~<strong>{data.estimatedWeeksToReadiness} weeks</strong> study estimated for {selectedRole}
              </span>
            </div>
          </div>

          {/* Compact Dual Columns: Acquired vs Missing */}
          <div className="ai-skills-split">
            <div className="ai-skills-col acquired">
              <div className="ai-col-header">
                <CheckCircle2 size={14} className="icon-emerald" />
                <h4>Acquired & Progressing Skills ({data.acquiredSkills?.length || 0})</h4>
              </div>
              <div className="ai-chips-list">
                {data.acquiredSkills?.map((skill, idx) => (
                  <span key={idx} className="ai-skill-chip acquired">
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="ai-skills-col missing">
              <div className="ai-col-header">
                <AlertCircle size={14} className="icon-amber" />
                <h4>Missing Skill Gaps ({data.missingSkills?.length || 0})</h4>
              </div>
              <div className="ai-chips-list">
                {data.missingSkills?.map((skill, idx) => (
                  <span key={idx} className="ai-skill-chip missing">
                    • {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Courses to Bridge the Gap */}
          {data.recommendedCourses && data.recommendedCourses.length > 0 && (
            <div className="ai-rec-courses-section">
              <div className="ai-rec-header">
                <Sparkles size={14} className="icon-indigo" />
                <h4>Recommended Courses to Bridge Your Gap</h4>
              </div>
              <div className="ai-rec-courses-grid">
                {data.recommendedCourses.map((course) => (
                  <div key={course.id} className="ai-rec-course-card">
                    <div className="rec-course-meta">
                      <span className="rec-category">{course.category}</span>
                      <span className="rec-rating">
                        <Star size={11} fill="#f59e0b" color="#f59e0b" /> {course.rating}
                      </span>
                    </div>
                    <strong className="rec-title">{course.title}</strong>
                    <div className="rec-footer">
                      <span className="rec-price">
                        {course.price > 0 ? `$${course.price}` : "Free"}
                      </span>
                      <Link to={`/course/${course.id}`} className="rec-link-btn">
                        <span>Enroll</span>
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default AiSkillGapWidget;
