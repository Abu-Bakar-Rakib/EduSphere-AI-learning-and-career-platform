import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/AuthService";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, Eye, EyeOff, Sparkles, GraduationCap, Briefcase, Shield } from "lucide-react";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    role: "STUDENT",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser(form);

      // Save user & token in context
      login(response);

      if (response.role === "ADMIN") navigate("/admin");
      else if (response.role === "TEACHER") navigate("/teacher/dashboard");
      else navigate("/");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Invalid email or password. Please verify your credentials.";
      setError(msg);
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
            <h1>Learn. Build. Excel.</h1>
            <p>
              Join thousands of learners building real skills with expert-led courses.
            </p>

            <div className="auth-testimonials-strip">
              <div className="auth-stat-item">
                <span className="auth-stat-number">120+</span>
                <span className="auth-stat-label">Production Courses</span>
              </div>
              <div className="auth-stat-item">
                <span className="auth-stat-number">98%</span>
                <span className="auth-stat-label">Completion Rate</span>
              </div>
              <div className="auth-stat-item">
                <span className="auth-stat-number">4.9/5</span>
                <span className="auth-stat-label">Student Satisfaction</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT FORM CARD */}
        <div className="auth-card-panel">
          <div className="auth-card-header">
            <h2>Welcome Back</h2>
            <p className="auth-subtitle">Sign in to continue your personalized learning track</p>
          </div>

          {error && <div className="auth-error-banner">{error}</div>}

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
              <span>Teacher</span>
            </button>
            <button
              type="button"
              className={`auth-role-tab ${form.role === "ADMIN" ? "active" : ""}`}
              onClick={() => setForm((prev) => ({ ...prev, role: "ADMIN" }))}
            >
              <Shield size={16} />
              <span>Admin</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form-body">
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
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-input-group">
              <div className="auth-label-row">
                <label htmlFor="password">Password</label>
                <Link to="/forgot-password" className="auth-forgot-link">
                  Forgot password?
                </Link>
              </div>
              <div className="auth-input-wrapper">
                <Lock size={18} className="auth-field-icon" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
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
              {loading ? "Authenticating..." : `Sign In as ${form.role.charAt(0) + form.role.slice(1).toLowerCase()}`}
            </button>
          </form>

          <div className="auth-footer-prompt">
            Don't have an account yet?{" "}
            <Link to="/register" className="auth-switch-link">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
