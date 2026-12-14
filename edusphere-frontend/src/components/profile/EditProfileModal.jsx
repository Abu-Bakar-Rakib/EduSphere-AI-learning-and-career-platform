import React, { useState } from "react";
import { X, User, FileText, Phone, MapPin, Check, AlertCircle } from "lucide-react";
import { updateStudentProfile, getStudentProfile } from "../../api/profileApi";
import "./EditProfileModal.css";

const EditProfileModal = ({ profile, onClose, onUpdate }) => {
  const [form, setForm] = useState({
    name: profile.name || "",
    bio: profile.bio || "",
    phone: profile.phone || "",
    location: profile.location || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await updateStudentProfile(form);
      const freshProfile = await getStudentProfile();
      onUpdate(freshProfile.data);
      onClose();
    } catch (err) {
      console.error("Edit profile error:", err);
      const detail = err.response?.data?.detail || err.response?.data?.message || "Failed to update profile. Please try again.";
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-modal-backdrop" onClick={onClose}>
      <div className="edit-profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="edit-profile-modal-header">
          <div className="modal-header-text">
            <h3>Edit Profile</h3>
            <p>Update your personal information & bio</p>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="edit-profile-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="edit-profile-form">
          <div className="form-group">
            <label htmlFor="edit-name">
              <User size={15} />
              <span>Full Name</span>
            </label>
            <input
              id="edit-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-bio">
              <FileText size={15} />
              <span>Bio</span>
            </label>
            <textarea
              id="edit-bio"
              name="bio"
              rows={3}
              value={form.bio}
              onChange={handleChange}
              placeholder="Tell us about yourself..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-phone">
                <Phone size={15} />
                <span>Phone</span>
              </label>
              <input
                id="edit-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="e.g. 01400334960"
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-location">
                <MapPin size={15} />
                <span>Location</span>
              </label>
              <input
                id="edit-location"
                name="location"
                type="text"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Dhaka, Bangladesh"
              />
            </div>
          </div>

          <div className="edit-profile-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
