import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  Bell,
  Shield,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { logout } from "../auth/auth";
import {
  updateEmail,
  updatePassword,
  updatePreferences,
  deleteAccount,
} from "../api/settingsApi";
import ChangeEmailModal from "../components/settings/ChangeEmailModal";
import ChangePasswordModal from "../components/settings/ChangePasswordModal";
import "./Settings.css";

const Settings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  /* ================= STATE ================= */
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  /* ================= BACKEND SYNC ================= */
  useEffect(() => {
    if (user?.role === "STUDENT") {
      updatePreferences({
        emailNotifications,
      }).catch(() => {});
    }
  }, [emailNotifications, user?.role]);

  /* ================= PROFILE REDIRECT ================= */
  const handleEditProfile = () => {
    if (user?.role === "STUDENT") {
      navigate("/profile");
    } else if (user?.role === "TEACHER") {
      navigate("/teacher/profile");
    } else if (user?.role === "ADMIN") {
      navigate("/admin/profile");
    }
  };

  /* ================= DELETE ACCOUNT ================= */
  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "⚠️ This action is permanent and irreversible. Are you sure you want to delete your account?"
    );

    if (!confirmDelete) return;

    try {
      await deleteAccount();
      logout();
    } catch {
      alert("Failed to delete account. Please try again.");
    }
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";
  const userRole = user?.role || "STUDENT";

  return (
    <div className="settings-page">
      <div className="settings-container">
        {/* ================= PAGE HEADER ================= */}
        <div className="settings-header">
          <h1 className="settings-title">Account Settings</h1>
          <p className="settings-subtitle">
            Manage your personal profile, security credentials, and preferences.
          </p>
        </div>

        {/* ================= USER OVERVIEW CARD ================= */}
        <div className="settings-profile-overview">
          <div className="settings-overview-avatar">{userInitial}</div>
          <div className="settings-overview-info">
            <div className="settings-overview-name-row">
              <h2>{user?.name || "EduSphere User"}</h2>
              <span className={`settings-role-badge role-${userRole.toLowerCase()}`}>
                {userRole === "TEACHER"
                  ? "Instructor"
                  : userRole === "ADMIN"
                  ? "Administrator"
                  : "Student"}
              </span>
            </div>
            <p className="settings-overview-email">{user?.email || "No email on record"}</p>
          </div>
          <div className="settings-overview-status">
            <CheckCircle2 size={16} className="status-icon" />
            <span>Active Account</span>
          </div>
        </div>

        {/* ================= SECTION: SECURITY & AUTH ================= */}
        <section className="settings-card">
          <div className="settings-card-header">
            <div className="card-header-icon-wrap">
              <Shield size={18} />
            </div>
            <div>
              <h3>Security & Authentication</h3>
              <p>Keep your login credentials up to date</p>
            </div>
          </div>

          <div className="settings-rows-list">
            {/* EMAIL ROW */}
            <div className="settings-row">
              <div className="settings-row-left">
                <div className="settings-row-icon">
                  <Mail size={16} />
                </div>
                <div className="settings-row-meta">
                  <span className="row-title">Email Address</span>
                  <span className="row-desc">
                    Your primary login address and destination for notices
                  </span>
                </div>
              </div>
              <div className="settings-row-right">
                <span className="settings-value-pill">{user?.email || "—"}</span>
                <button
                  className="settings-action-btn"
                  onClick={() => setShowEmailModal(true)}
                >
                  Change Email
                </button>
              </div>
            </div>

            {/* PASSWORD ROW */}
            <div className="settings-row">
              <div className="settings-row-left">
                <div className="settings-row-icon">
                  <Lock size={16} />
                </div>
                <div className="settings-row-meta">
                  <span className="row-title">Account Password</span>
                  <span className="row-desc">
                    Update your password regularly for security
                  </span>
                </div>
              </div>
              <div className="settings-row-right">
                <span className="settings-value-pill masked">••••••••••••</span>
                <button
                  className="settings-action-btn"
                  onClick={() => setShowPasswordModal(true)}
                >
                  Update Password
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION: PROFILE INFO ================= */}
        <section className="settings-card">
          <div className="settings-card-header">
            <div className="card-header-icon-wrap">
              <User size={18} />
            </div>
            <div>
              <h3>Profile Information</h3>
              <p>Manage your public persona, bio, and academic details</p>
            </div>
          </div>

          <div className="settings-rows-list">
            <div className="settings-row">
              <div className="settings-row-left">
                <div className="settings-row-icon">
                  <Sparkles size={16} />
                </div>
                <div className="settings-row-meta">
                  <span className="row-title">Personal Details & Bio</span>
                  <span className="row-desc">
                    Update your display name, location, contact, and headline
                  </span>
                </div>
              </div>
              <div className="settings-row-right">
                <button className="settings-action-btn primary" onClick={handleEditProfile}>
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION: PREFERENCES ================= */}
        {user?.role === "STUDENT" && (
          <section className="settings-card">
            <div className="settings-card-header">
              <div className="card-header-icon-wrap">
                <Bell size={18} />
              </div>
              <div>
                <h3>Notifications & Updates</h3>
                <p>Customize communication from courses and platform</p>
              </div>
            </div>

            <div className="settings-rows-list">
              <div className="settings-row">
                <div className="settings-row-left">
                  <div className="settings-row-icon">
                    <Bell size={16} />
                  </div>
                  <div className="settings-row-meta">
                    <span className="row-title">Email Notifications</span>
                    <span className="row-desc">
                      Receive notices about course enrollments, lectures, and certificates
                    </span>
                  </div>
                </div>
                <div className="settings-row-right">
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={() => setEmailNotifications((prev) => !prev)}
                    />
                    <span className="settings-switch-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= SECTION: DANGER ZONE ================= */}
        <section className="settings-card danger-zone">
          <div className="settings-card-header">
            <div className="card-header-icon-wrap danger">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h3>Danger Zone</h3>
              <p>Irreversible and permanent account actions</p>
            </div>
          </div>

          <div className="danger-zone-content">
            <div className="danger-zone-text">
              <span className="row-title">Delete Account</span>
              <span className="row-desc">
                Permanently delete your EduSphere profile, course progress, and credentials.
              </span>
            </div>
            <button className="settings-btn-danger" onClick={handleDeleteAccount}>
              Delete Account
            </button>
          </div>
        </section>
      </div>

      {/* ================= MODALS ================= */}
      {showEmailModal && (
        <ChangeEmailModal
          onClose={() => setShowEmailModal(false)}
          onSave={async (data) => {
            try {
              await updateEmail(data);
              alert("Email updated successfully. Please log in with your new email.");
              logout();
            } catch (err) {
              alert(err.response?.data?.message || "Failed to update email.");
            }
          }}
        />
      )}

      {showPasswordModal && (
        <ChangePasswordModal
          onClose={() => setShowPasswordModal(false)}
          onSave={async (data) => {
            try {
              await updatePassword(data);
              alert("Password updated successfully. Please log in with your new password.");
              logout();
            } catch {
              alert("Failed to update password.");
            }
          }}
        />
      )}
    </div>
  );
};

export default Settings;
