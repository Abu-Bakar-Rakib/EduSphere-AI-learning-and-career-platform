import React, { useState, useEffect } from "react";
import { User, FileText, Phone, MapPin, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { createStudentProfile } from "../../api/profileApi";
import { useAuth } from "../../context/AuthContext";
import "./CreateProfileForm.css";

const CreateProfileForm = ({ onSuccess }) => {
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || "",
    bio: "",
    phone: "",
    location: "",
  });

  useEffect(() => {
    if (user?.name && !form.name) {
      setForm((prev) => ({ ...prev, name: user.name }));
    }
  }, [user]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await createStudentProfile(form);
      onSuccess(res.data);
    } catch (err) {
      console.error("Profile creation error:", err);
      const detail = err.response?.data?.detail || err.response?.data?.message || "Failed to create profile. Please check your connection and try again.";
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-profile-wrapper">
      <div className="create-profile-card">
        <div className="create-profile-badge">
          <Sparkles size={14} className="sparkle-icon" />
          <span>Profile Setup</span>
        </div>

        <h2 className="create-profile-title">Complete Your Profile</h2>
        <p className="create-profile-subtitle">
          Personalize your learning space, unlock certificates, and showcase your achievements across EduSphere.
        </p>

        {error && (
          <div className="create-profile-error-banner">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="create-profile-form">
          <div className="form-group">
            <label htmlFor="pf-name">
              <User size={15} />
              <span>Full Name</span>
            </label>
            <input
              id="pf-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Abu Bakar Rakib"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="pf-bio">
              <FileText size={15} />
              <span>Bio / Headline</span>
            </label>
            <textarea
              id="pf-bio"
              name="bio"
              rows={3}
              value={form.bio}
              onChange={handleChange}
              placeholder="Tell others about your interests, field of study, or learning goals..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pf-phone">
                <Phone size={15} />
                <span>Phone Number</span>
              </label>
              <input
                id="pf-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="e.g. 01400334960"
              />
            </div>

            <div className="form-group">
              <label htmlFor="pf-location">
                <MapPin size={15} />
                <span>Location</span>
              </label>
              <input
                id="pf-location"
                name="location"
                type="text"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Dhaka, Bangladesh"
              />
            </div>
          </div>

          <button
            type="submit"
            className="create-profile-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-loading">Saving Profile...</span>
            ) : (
              <>
                <span>Save Profile & Continue</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateProfileForm;
