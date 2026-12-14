import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCompletedCourses } from "../../api/profileApi";
import { downloadCertificate } from "../../api/certificateApi";
import { downloadBlob } from "../../utils/downloadFile";
import {
  Award,
  Download,
  CheckCircle2,
  Calendar,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import "./CertificatesPage.css";

const CertificatesPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  const loadCertificates = async () => {
    try {
      const res = await getCompletedCourses();
      setCourses(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      console.error("Failed to load certificates", err);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const handleDownload = async (courseId, courseTitle) => {
    setDownloadingId(courseId);
    try {
      const res = await downloadCertificate(courseId);
      downloadBlob(res.data, `${courseTitle || "Course"}-Official-Certificate.pdf`);
    } catch (err) {
      console.error("Certificate download error:", err);
      alert("Failed to download certificate. Make sure you have completed the course lectures or passed the assessment.");
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="cert-page">
        <div className="cert-loading-box">
          <div className="cert-spinner"></div>
          <p>Loading your certificates & credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cert-page">
      <div className="cert-container">
        {/* HEADER SECTION */}
        <div className="cert-header">
          <div className="cert-header-badge">
            <Award size={15} />
            <span>Verified Credentials</span>
          </div>
          <h1>My Certificates & Achievements</h1>
          <p>
            Official diplomas and verified proof-of-work certificates earned through EduSphere masterclasses. Each certificate includes mentor credentials, course specialization, and a cryptographically verifiable ID.
          </p>

          <div className="cert-stats-strip">
            <div className="cert-stat-item">
              <span className="stat-num">{courses.length}</span>
              <span className="stat-label">Certificates Earned</span>
            </div>
            <div className="cert-stat-divider"></div>
            <div className="cert-stat-item">
              <span className="stat-num">{courses.length > 0 ? "100%" : "0%"}</span>
              <span className="stat-label">Completion Status</span>
            </div>
            <div className="cert-stat-divider"></div>
            <div className="cert-stat-item">
              <span className="stat-num">
                <ShieldCheck size={20} className="text-emerald-500 inline" />
              </span>
              <span className="stat-label">Verified Mentors</span>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        {courses.length === 0 ? (
          <div className="cert-empty-card">
            <div className="empty-cert-icon-wrap">
              <Award size={48} />
            </div>
            <h2>No Certificates Earned Yet</h2>
            <p>
              Complete all lecture videos in an enrolled course or achieve at least 70% on the final assessment to unlock your official PDF certificate.
            </p>
            <div className="empty-cert-actions">
              <Link to="/browse" className="cert-btn-primary">
                <BookOpen size={17} />
                <span>Browse Courses</span>
              </Link>
              <Link to="/profile" className="cert-btn-outline">
                <span>View Dashboard</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="cert-grid">
            {courses.map((c) => {
              const cId = c.courseId || c.id;
              const title = c.courseTitle || c.title || "Course Masterclass";
              const isDownloading = downloadingId === cId;

              return (
                <div key={cId} className="cert-card">
                  <div className="cert-card-header">
                    <div className="cert-badge-accredited">
                      <ShieldCheck size={14} />
                      <span>Accredited Certificate</span>
                    </div>
                    <span className="cert-date">
                      <Calendar size={13} />
                      {c.completedAt || "Recently"}
                    </span>
                  </div>

                  <div className="cert-card-body">
                    <h3 className="cert-course-title">{title}</h3>
                    {c.description && (
                      <p className="cert-course-desc">
                        {c.description.length > 130
                          ? `${c.description.substring(0, 130)}...`
                          : c.description}
                      </p>
                    )}

                    <div className="cert-meta-row">
                      <div className="cert-status-pill">
                        <CheckCircle2 size={14} />
                        <span>Curriculum Completed & Verified</span>
                      </div>
                    </div>
                  </div>

                  <div className="cert-card-footer">
                    <button
                      className="cert-btn-download"
                      disabled={isDownloading}
                      onClick={() => handleDownload(cId, title)}
                      title="Download high-resolution official PDF certificate"
                    >
                      <Download size={16} />
                      <span>{isDownloading ? "Generating PDF..." : "Download (PDF)"}</span>
                    </button>

                    <button
                      className="cert-btn-verify"
                      onClick={() => {
                        if (c.certificateCode) {
                          navigate(`/verify-certificate/${c.certificateCode}`);
                        } else {
                          navigate(`/verify-certificate`);
                        }
                      }}
                      title="Verify credential on public registry and share to LinkedIn"
                    >
                      <ShieldCheck size={15} />
                      <span>Verify & Share</span>
                    </button>

                    <button
                      className="cert-btn-view-course"
                      onClick={() => navigate(`/course/${cId}`)}
                      title="View course curriculum and details"
                    >
                      <ExternalLink size={15} />
                      <span>Overview</span>
                    </button>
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

export default CertificatesPage;
