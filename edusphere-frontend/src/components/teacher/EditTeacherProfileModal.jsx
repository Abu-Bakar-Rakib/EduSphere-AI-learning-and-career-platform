import React, { useState } from "react";
import { X, User, Briefcase, Calendar, Phone, MapPin, Globe, Linkedin, Github, FileText, AlertCircle } from "lucide-react";
import "./EditTeacherProfileModal.css";

const EditTeacherProfileModal = ({ profile, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: profile.name || "",
    workingField: profile.workingField || profile.headline || "",
    experienceYears: profile.experienceYears ?? profile.years_of_experience ?? 0,
    phone: profile.phone || "",
    location: profile.location || "",
    linkedin: profile.linkedin || "",
    website: profile.website || "",
    github: profile.github || "",
    bio: profile.bio || "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      await onSave(form);
      onClose();
    } catch (err) {
      console.error("Failed to save teacher profile:", err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="teacher-modal-backdrop" onClick={onClose}>
      <div className="teacher-edit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="teacher-modal-header">
          <div>
            <h3>Edit Instructor Profile</h3>
            <p>Update your public bio, credentials, and contact links.</p>
          </div>
          <button className="teacher-modal-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="teacher-modal-error">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="teacher-modal-form">
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="t-name">
                <User size={14} /> Full Name *
              </label>
              <input
                id="t-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Dr. Jane Smith"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="t-field">
                <Briefcase size={14} /> Headline / Expertise
              </label>
              <input
                id="t-field"
                name="workingField"
                type="text"
                value={form.workingField}
                onChange={handleChange}
                placeholder="e.g. Senior Machine Learning Specialist"
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="t-exp">
                <Calendar size={14} /> Years of Experience
              </label>
              <input
                id="t-exp"
                type="number"
                min="0"
                max="60"
                name="experienceYears"
                value={form.experienceYears}
                onChange={handleChange}
                placeholder="e.g. 8"
              />
            </div>

            <div className="form-group">
              <label htmlFor="t-phone">
                <Phone size={14} /> Phone
              </label>
              <input
                id="t-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="e.g. +1 555 123 4567"
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="t-location">
                <MapPin size={14} /> Location
              </label>
              <input
                id="t-location"
                name="location"
                type="text"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. San Francisco, CA"
              />
            </div>

            <div className="form-group">
              <label htmlFor="t-linkedin">
                <Linkedin size={14} /> LinkedIn URL
              </label>
              <input
                id="t-linkedin"
                name="linkedin"
                type="url"
                value={form.linkedin}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="t-website">
                <Globe size={14} /> Website / Portfolio
              </label>
              <input
                id="t-website"
                name="website"
                type="url"
                value={form.website}
                onChange={handleChange}
                placeholder="https://yourportfolio.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="t-github">
                <Github size={14} /> GitHub Profile
              </label>
              <input
                id="t-github"
                name="github"
                type="url"
                value={form.github}
                onChange={handleChange}
                placeholder="https://github.com/username"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="t-bio">
              <FileText size={14} /> Bio & Teaching Philosophy
            </label>
            <textarea
              id="t-bio"
              name="bio"
              rows={4}
              value={form.bio}
              onChange={handleChange}
              placeholder="Share your background, industry experience, and what students will learn in your courses..."
            />
          </div>

          <div className="teacher-modal-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? "Saving Changes..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTeacherProfileModal;
