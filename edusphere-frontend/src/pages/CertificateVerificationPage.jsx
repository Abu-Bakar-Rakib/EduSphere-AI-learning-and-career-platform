import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/api";
import {
  ShieldCheck,
  CheckCircle2,
  Award,
  Calendar,
  User,
  BookOpen,
  Share2,
  Download,
  Copy,
  Check,
  Search,
  ExternalLink,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import "./CertificateVerificationPage.css";

const CertificateVerificationPage = () => {
  const { code: routeCode } = useParams();
  const navigate = useNavigate();

  const [inputCode, setInputCode] = useState(routeCode || "");
  const [certData, setCertData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const fetchCertificate = async (codeToFetch) => {
    if (!codeToFetch || !codeToFetch.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/certificates/verify/${encodeURIComponent(codeToFetch.trim())}`);
      setCertData(res.data);
    } catch (err) {
      setCertData(null);
      setError(
        err.response?.data?.error ||
          `No verified certificate record found for "${codeToFetch}". Please check the code and try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (routeCode) {
      setInputCode(routeCode);
      fetchCertificate(routeCode);
    }
  }, [routeCode]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputCode.trim()) {
      navigate(`/verify-certificate/${inputCode.trim()}`);
    }
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleAddToLinkedIn = () => {
    if (!certData) return;
    const certName = encodeURIComponent(certData.courseTitle || "Course Certificate");
    const orgName = encodeURIComponent("EduSphere Learning Academy");
    const certUrl = encodeURIComponent(window.location.href);
    const certId = encodeURIComponent(certData.certificateCode || "");
    
    // Parse issue year and month if available
    let issueYear = "";
    let issueMonth = "";
    if (certData.issuedTimestamp) {
      const d = new Date(certData.issuedTimestamp);
      issueYear = d.getFullYear();
      issueMonth = d.getMonth() + 1;
    }

    const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${certName}&organizationName=${orgName}&issueYear=${issueYear}&issueMonth=${issueMonth}&certUrl=${certUrl}&certId=${certId}`;
    window.open(linkedInUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="cv-page">
      <div className="cv-container">
        {/* TOP BRAND HEADER */}
        <div className="cv-header">
          <div className="cv-badge">
            <ShieldCheck size={16} />
            <span>Official Credential Registry</span>
          </div>
          <h1>Verify Certificate of Achievement</h1>
          <p>
            Verify the authenticity and completion status of certificates issued by EduSphere Learning Academy.
          </p>

          {/* SEARCH BOX */}
          <form className="cv-search-form" onSubmit={handleSearch}>
            <div className="cv-search-input-wrap">
              <Search size={18} className="cv-search-icon" />
              <input
                type="text"
                placeholder="Enter Certificate Code (e.g. EDU-2026-X8Y9)"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                className="cv-search-input"
              />
            </div>
            <button type="submit" className="cv-search-btn" disabled={loading}>
              {loading ? "Verifying..." : "Verify Credential"}
            </button>
          </form>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="cv-error-card">
            <div className="cv-error-icon">✕</div>
            <div className="cv-error-content">
              <h3>Verification Unsuccessful</h3>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && (
          <div className="cv-loading-card">
            <div className="cv-spinner"></div>
            <p>Verifying cryptographic record with EduSphere Academy Registry...</p>
          </div>
        )}

        {/* CERTIFICATE DETAILS CARD */}
        {certData && !loading && (
          <div className="cv-result-card">
            {/* SUCCESS BANNER */}
            <div className="cv-status-banner">
              <div className="cv-status-left">
                <div className="cv-status-icon">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <div className="cv-status-title">Verified Authentic Credential</div>
                  <div className="cv-status-sub">Issued by EduSphere Learning Academy &bull; ID: {certData.certificateCode}</div>
                </div>
              </div>
              <div className="cv-seal-badge">
                <Award size={18} />
                <span>OFFICIAL SEAL</span>
              </div>
            </div>

            {/* CERTIFICATE PREVIEW BODY */}
            <div className="cv-cert-body">
              <div className="cv-cert-decor-top"></div>
              
              <div className="cv-cert-issuer">
                <GraduationCap size={20} className="cv-issuer-icon" />
                <span>EDUSPHERE LEARNING ACADEMY</span>
              </div>

              <div className="cv-cert-subtitle">This certificate is proudly awarded to</div>
              <div className="cv-student-name">{certData.studentName}</div>

              <div className="cv-cert-statement">
                for successfully completing all curriculum requirements, hands-on practical assignments, and final assessment for
              </div>

              <div className="cv-course-title">{certData.courseTitle}</div>

              <div className="cv-cert-meta-grid">
                <div className="cv-meta-item">
                  <span className="cv-meta-label">Category / Field</span>
                  <span className="cv-meta-val">{certData.courseCategory || "Computer Science & Engineering"}</span>
                </div>
                <div className="cv-meta-item">
                  <span className="cv-meta-label">Date of Issuance</span>
                  <span className="cv-meta-val">{certData.issuedAt}</span>
                </div>
                <div className="cv-meta-item">
                  <span className="cv-meta-label">Lead Mentor & Instructor</span>
                  <span className="cv-meta-val">{certData.instructorName}</span>
                </div>
                <div className="cv-meta-item">
                  <span className="cv-meta-label">Mastery Assessment</span>
                  <span className="cv-meta-val grade">{certData.grade}</span>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="cv-actions-bar">
                {certData.downloadUrl && (
                  <a
                    href={certData.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cv-btn cv-btn-primary"
                  >
                    <Download size={16} />
                    <span>Download Official PDF</span>
                  </a>
                )}

                <button className="cv-btn cv-btn-linkedin" onClick={handleAddToLinkedIn}>
                  <Share2 size={16} />
                  <span>Add to LinkedIn Profile</span>
                </button>

                <button className="cv-btn cv-btn-secondary" onClick={handleCopyLink}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? "Link Copied!" : "Copy Verification Link"}</span>
                </button>
              </div>

              <div className="cv-footer-legal">
                <span>Verification Hash: {certData.certificateCode}</span>
                <span>&bull;</span>
                <span>Secured and guaranteed by EduSphere LMS Credential Authority</span>
              </div>
            </div>
          </div>
        )}

        {/* RECENT HINT IF NO SEARCH PERFORMED YET */}
        {!routeCode && !certData && !loading && (
          <div className="cv-empty-placeholder">
            <Award size={48} className="cv-placeholder-icon" />
            <h3>Check any EduSphere Credential</h3>
            <p>
              Paste the Certificate ID found at the bottom of any official EduSphere Certificate to verify its authentic cryptographic signature.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CertificateVerificationPage;
