import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAdminDashboard } from "../../api/adminApi";
import {
  Users,
  GraduationCap,
  BookOpen,
  DollarSign,
  TrendingUp,
  Activity,
  ShieldCheck,
  FileText,
  CreditCard,
  ClipboardList,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import "./AdminLayout.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getAdminDashboard()
      .then((res) => setStats(res.data))
      .catch((err) => console.error("Admin dashboard load failed", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <div className="adm-loading-box">
        <div className="adm-spinner"></div>
        <p>Loading administrative dashboard...</p>
      </div>
    );
  }

  const statItems = [
    {
      label: "Active Instructors",
      value: stats.totalTeachers ?? 0,
      icon: <Users size={22} />,
      subtext: "Verified teaching faculty",
      link: "/admin/teachers",
      color: "var(--primary)",
    },
    {
      label: "Enrolled Students",
      value: stats.totalStudents ?? 0,
      icon: <GraduationCap size={22} />,
      subtext: "Learners worldwide",
      link: "/admin/students",
      color: "var(--accent-cyan)",
    },
    {
      label: "Published Courses",
      value: stats.totalCourses ?? 0,
      icon: <BookOpen size={22} />,
      subtext: "Curricula in catalog",
      link: "/admin/courses",
      color: "var(--accent-purple)",
    },
    {
      label: "Platform Revenue",
      value: `$${Number(stats.totalRevenue ?? 0).toLocaleString()}`,
      icon: <DollarSign size={22} />,
      subtext: "Gross processed volume",
      link: "/admin/revenue",
      color: "var(--accent-emerald)",
    },
  ];

  return (
    <div className="adm-dashboard">
      {/* HEADER */}
      <div className="adm-header">
        <div>
          <div className="adm-badge">
            <ShieldCheck size={14} />
            <span>Root Administrator</span>
          </div>
          <h1>System Overview & Analytics</h1>
          <p className="adm-subtitle">
            Real-time platform metrics, user moderation, and curriculum governance.
          </p>
        </div>

        <div className="adm-status-chip">
          <span className="adm-pulse-dot"></span>
          <span>Core API Services Online</span>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="adm-metrics-grid">
        {statItems.map((item, idx) => (
          <div key={idx} className="adm-metric-card">
            <div className="adm-metric-top">
              <span className="adm-metric-label">{item.label}</span>
              <div
                className="adm-metric-icon-box"
                style={{ color: item.color, background: `${item.color}15` }}
              >
                {item.icon}
              </div>
            </div>
            <div className="adm-metric-value">{item.value}</div>
            <div className="adm-metric-footer">
              <span className="adm-metric-sub">{item.subtext}</span>
              <Link to={item.link} className="adm-metric-link">
                <span>Manage</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* QUICK COMMAND CENTER SHORTCUTS */}
      <div className="adm-panels-row">
        {/* QUICK ACTIONS */}
        <div className="adm-section-card">
          <div className="adm-section-header">
            <Activity size={18} className="adm-sec-icon" />
            <h3>Quick Operations</h3>
          </div>
          <div className="adm-actions-grid">
            <Link to="/admin/teachers" className="adm-action-tile">
              <Users size={20} className="adm-tile-icon" />
              <div>
                <strong>Faculty Directory</strong>
                <p>Manage, verify, and audit teacher accounts</p>
              </div>
            </Link>

            <Link to="/admin/students" className="adm-action-tile">
              <GraduationCap size={20} className="adm-tile-icon" />
              <div>
                <strong>Student Roster</strong>
                <p>Track learner enrollments and activity status</p>
              </div>
            </Link>

            <Link to="/admin/courses" className="adm-action-tile">
              <BookOpen size={20} className="adm-tile-icon" />
              <div>
                <strong>Course Governance</strong>
                <p>Review curricula, lectures, and status tags</p>
              </div>
            </Link>

            <Link to="/admin/audit-logs" className="adm-action-tile">
              <ClipboardList size={20} className="adm-tile-icon" />
              <div>
                <strong>System Audit Logs</strong>
                <p>Inspect security events and platform activity</p>
              </div>
            </Link>

            <Link to="/admin/payments" className="adm-action-tile">
              <CreditCard size={20} className="adm-tile-icon" />
              <div>
                <strong>Payment Settlements</strong>
                <p>Review student transaction confirmations</p>
              </div>
            </Link>

            <Link to="/admin/reports" className="adm-action-tile">
              <FileText size={20} className="adm-tile-icon" />
              <div>
                <strong>System Reports</strong>
                <p>Generate analytical exports and compliance logs</p>
              </div>
            </Link>
          </div>
        </div>

        {/* HEALTH & INFRASTRUCTURE */}
        <div className="adm-section-card health">
          <div className="adm-section-header">
            <ShieldCheck size={18} className="adm-sec-icon" />
            <h3>System Health & Governance</h3>
          </div>

          <div className="adm-health-list">
            <div className="adm-health-item">
              <div className="adm-health-left">
                <CheckCircle2 size={16} className="adm-check-emerald" />
                <span>Django REST Backend API</span>
              </div>
              <span className="adm-pill-ok">Healthy</span>
            </div>

            <div className="adm-health-item">
              <div className="adm-health-left">
                <CheckCircle2 size={16} className="adm-check-emerald" />
                <span>SQLite DB Storage & Transactions</span>
              </div>
              <span className="adm-pill-ok">Operational</span>
            </div>

            <div className="adm-health-item">
              <div className="adm-health-left">
                <CheckCircle2 size={16} className="adm-check-emerald" />
                <span>JWT Authentication & Token Security</span>
              </div>
              <span className="adm-pill-ok">Enforced</span>
            </div>

            <div className="adm-health-item">
              <div className="adm-health-left">
                <CheckCircle2 size={16} className="adm-check-emerald" />
                <span>ReportLab PDF Certificate Engine</span>
              </div>
              <span className="adm-pill-ok">Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
