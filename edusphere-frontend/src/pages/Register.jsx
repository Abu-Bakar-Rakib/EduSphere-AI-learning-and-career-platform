import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser, checkEmailExists } from "../services/AuthService";
import { Mail, Lock, User, Eye, EyeOff, Sparkles, GraduationCap, Briefcase, CheckCircle2 } from "lucide-react";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: "STUDENT",
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    /* ---------- FRONTEND VALIDATION ---------- */
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    try {
      setLoading(true);

      // Email uniqueness check
      const emailExists = await checkEmailExists(form.email);
      if (emailExists) {
        setError("This email address is already registered. Please log in or use another email.");
        setLoading(false);
        return;
      }

      // Register user
      await registerUser(form);

      setSuccess("Account successfully created! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1400);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || "Registration failed. Please check your information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-wrapper">
        {/* LEFT MARKETING SIDEBAR */}
        <div className="auth-brand-panel">
          <div className="auth-brand-content">
            <div className="auth-logo-badge">
              <Sparkles size={18} />
              <span>EduSphere Cloud</span>
            </div>
            <h1>Unlock Unlimited Potential</h1>
            <p>
              Get immediate access to high-impact curricula, interactive quizzes, industry certificates, and AI tutoring on one unified platform.
            </p>

            <div className="auth-perks-list">
              <div className="auth-perk-item">
                <CheckCircle2 size={18} className="auth-perk-icon" />
                <span>Hands-on real world project roadmaps</span>
              </div>
              <div className="auth-perk-item">
                <CheckCircle2 size={18} className="auth-perk-icon" />
                <span>Accredited completion certificates</span>
              </div>
              <div className="auth-perk-item">
                <CheckCircle2 size={18} className="auth-perk-icon" />
                <span>Direct mentorship & community Q&A</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT FORM CARD */}
        <div className="auth-card-panel">
          <div className="auth-card-header">
            <h2>Create an Account</h2>
            <p className="auth-subtitle">Join EduSphere as a Student or Instructor</p>
          </div>

          {error && <div className="auth-error-banner">{error}</div>}
          {success && <div className="auth-success-banner">{success}</div>}

          {/* ROLE SELECTOR */}
          <div className="auth-role-tabs">
            <button
              type="button"
              className={`auth-role-tab ${form.role === "STUDENT" ? "active" : ""}`}
              onClick={() => setForm((prev) => ({ ...prev, role: "STUDENT" }))}
            >
              <GraduationCap size={16} />
              <span>Student</span>
            </button>
            <button
              type="button"
              className={`auth-role-tab ${form.role === "TEACHER" ? "active" : ""}`}
              onClick={() => setForm((prev) => ({ ...prev, role: "TEACHER" }))}
            >
              <Briefcase size={16} />
              <span>Teacher / Mentor</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form-body">
            <div className="auth-input-group">
              <label htmlFor="name">Full Name</label>
              <div className="auth-input-wrapper">
                <User size={18} className="auth-field-icon" />
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="e.g. Alex Morgan"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="email">Email Address</label>
              <div className="auth-input-wrapper">
                <Mail size={18} className="auth-field-icon" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="password">Password (minimum 8 characters)</label>
              <div className="auth-input-wrapper">
                <Lock size={18} className="auth-field-icon" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a secure password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Creating Account..." : `Register as ${form.role.charAt(0) + form.role.slice(1).toLowerCase()}`}
            </button>
          </form>

          <div className="auth-footer-prompt">
            Already have an account?{" "}
            <Link to="/login" className="auth-switch-link">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
