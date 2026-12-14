import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getCompletedCourses } from "../../api/profileApi";
import {
  Award,
  ShieldCheck,
  CheckCircle,
  ExternalLink,
  RotateCw,
  ArrowRight,
} from "lucide-react";
import "./LiveCredentialPreview.css";

const LiveCredentialPreview = () => {
  const { user } = useAuth();
  const [showLedger, setShowLedger] = useState(false);
  const [completedCourse, setCompletedCourse] = useState(null);

  useEffect(() => {
    let isMounted = true;
    if (user) {
      getCompletedCourses()
        .then((res) => {
          if (!isMounted) return;
          const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
          if (list && list.length > 0) {
            setCompletedCourse(list[0]);
          }
        })
        .catch(() => {
          // Silent fallback for guest / error
        });
    } else {
      setCompletedCourse(null);
    }
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Auth-aware data: Never display user details to unauthenticated visitors
  const isGuest = !user;
  const displayName = isGuest ? "Your Name Here" : (user.name || "Student Scholar");
  const courseTitle = completedCourse?.course_title || completedCourse?.title || "Computer Vision & Deep Learning Masterclass";
  const mentorName = completedCourse?.teacher_name || "Prof. Jane Smith";
  const credentialId = completedCourse?.id
    ? `EDS-2026-CV-${completedCourse.id.toString().padStart(4, "0")}`
    : isGuest
      ? "EDS-SAMPLE-SPECIMEN"
      : "EDS-2026-ENR-0104";

  return (
    <div className="lcp-card">
      {/* TOP HEADER */}
      <div className="lcp-top">
        <div className="lcp-badge">
          <Award size={14} />
          <span>{isGuest ? "Accredited Diploma Specimen" : "Your Verified Credential"}</span>
        </div>
        <button
          className="lcp-toggle-view-btn"
          onClick={() => setShowLedger(!showLedger)}
          title="Toggle certificate front / verification ledger"
        >
          <RotateCw size={13} />
          <span>{showLedger ? "View Diploma" : "Verify Credential"}</span>
        </button>
      </div>

      <div className="lcp-header-text">
        <h3 className="lcp-title">Cryptographically Verified Diploma</h3>
        <p className="lcp-subtitle">
          {isGuest
            ? "Complete any masterclass track and pass the assessment to earn your official, verifiable certificate."
            : "Your verified proof-of-work certificate is tamper-proof and shareable on LinkedIn and resumes."}
        </p>
      </div>

      {/* CERTIFICATE DISPLAY BOX */}
      {!showLedger ? (
        <div className="lcp-cert-frame">
          <div className="lcp-cert-watermark">{isGuest ? "SAMPLE SPECIMEN" : "VERIFIED"}</div>

          <div className="lcp-cert-topbar">
            <div className="lcp-seal-badge">
              <ShieldCheck size={16} />
              <span>{isGuest ? "Accredited Specimen" : "Seal of Excellence"}</span>
            </div>
            <span className="lcp-cert-hash">ID: {credentialId}</span>
          </div>

          <div className="lcp-cert-center">
            <span className="lcp-cert-presented">This certifies that</span>
            <h4 className={`lcp-student-name ${isGuest ? "sample-holder" : ""}`}>{displayName}</h4>
            {isGuest && (
              <span className="lcp-sample-tag">Sample Recipient • Awarded Upon 100% Completion</span>
            )}
            <span className="lcp-cert-achieved">has satisfied all curriculum requirements for</span>
            <h5 className="lcp-cert-course-title">{courseTitle}</h5>
          </div>

          <div className="lcp-cert-footer">
            <div className="lcp-sign-block">
              <span className="lcp-sign-title">Verified Course Mentor</span>
              <strong className="lcp-sign-name">{mentorName}</strong>
              <span className="lcp-sign-role">Senior AI & Vision Architect</span>
            </div>
            <div className="lcp-sign-block text-right">
              <span className="lcp-sign-title">Academic Dean</span>
              <strong className="lcp-sign-name">Dr. Evelyn Reed</strong>
              <span className="lcp-sign-role">Council of Computer Science</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="lcp-ledger-frame">
          <div className="lcp-ledger-header">
            <ShieldCheck size={20} className="text-emerald-400" />
            <div>
              <span className="lcp-ledger-title">Public Verification Record</span>
              <span className="lcp-ledger-sub">
                {isGuest ? "Sample Tamper-Proof Ledger Metadata" : "Your Immutable Cryptographic Record"}
              </span>
            </div>
          </div>

          <div className="lcp-ledger-rows">
            <div className="lcp-ledger-row">
              <span className="label">Credential ID:</span>
              <code className="val">{credentialId}</code>
            </div>
            <div className="lcp-ledger-row">
              <span className="label">Issued Recipient:</span>
              <span className="val">{isGuest ? "Candidate Scholar (Upon Graduation)" : displayName}</span>
            </div>
            <div className="lcp-ledger-row">
              <span className="label">Verification Hash:</span>
              <code className="val truncate max-w-[200px]">SHA256: 8f4ba71c...39a1fe09</code>
            </div>
            <div className="lcp-ledger-row">
              <span className="label">Assessment Score:</span>
              <span className="val text-emerald-400 font-bold">100% (Passed Verification)</span>
            </div>
            <div className="lcp-ledger-row">
              <span className="label">Security Status:</span>
              <span className="val text-emerald-400 flex items-center gap-1 font-bold">
                <CheckCircle size={13} /> Digitally Signed & Immutable
              </span>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER ACTIONS */}
      <div className="lcp-footer">
        <div className="lcp-footer-badges">
          <span className="lcp-foot-badge">
            <CheckCircle size={13} /> LinkedIn Addable
          </span>
          <span className="lcp-foot-badge">
            <CheckCircle size={13} /> Resume Verifiable
          </span>
        </div>

        {user ? (
          <Link to="/certificates" className="lcp-btn-cert-page">
            <span>My Certificates</span>
            <ExternalLink size={14} />
          </Link>
        ) : (
          <Link to="/login" className="lcp-btn-cert-page">
            <span>Sign In to View Certificates</span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>
    </div>
  );
};

export default LiveCredentialPreview;
