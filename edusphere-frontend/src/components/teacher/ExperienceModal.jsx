import React, { useEffect, useState } from "react";
import { X, Briefcase, Building, Calendar, AlertCircle } from "lucide-react";
import "./ExperienceModal.css";

const ExperienceModal = ({ initialData, onClose, onSave }) => {
  const [form, setForm] = useState({
    company: "",
    designation: "",
    startDate: "",
    endDate: "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        company: initialData.company || "",
        designation: initialData.designation || initialData.title || "",
        startDate: initialData.startDate || initialData.start_date || "",
        endDate: initialData.endDate || initialData.end_date || "",
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.designation.trim()) {
      setError("Company and Designation / Title are required.");
      return;
    }

    try {
      setSaving(true);
      await onSave(form);
      onClose();
    } catch (err) {
      console.error("Save experience error:", err);
      setError("Failed to save experience record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="teacher-exp-backdrop" onClick={onClose}>
      <div className="teacher-exp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="teacher-modal-header">
          <div className="modal-title-with-icon">
            <Briefcase size={20} className="header-icon" />
            <h3>{initialData ? "Edit Experience" : "Add Experience"}</h3>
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
          <div className="form-group">
            <label htmlFor="texp-desig">
              <Briefcase size={14} /> Designation / Job Title *
            </label>
            <input
              id="texp-desig"
              name="designation"
              placeholder="e.g. Lead Software Architect"
              value={form.designation}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="texp-comp">
              <Building size={14} /> Organization / Company *
            </label>
            <input
              id="texp-comp"
              name="company"
              placeholder="e.g. Google / Microsoft / DeepMind"
              value={form.company}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="texp-start">
                <Calendar size={14} /> Start Date / Year
              </label>
              <input
                id="texp-start"
                name="startDate"
                placeholder="e.g. 2019"
                value={form.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="texp-end">
                <Calendar size={14} /> End Date (or Present)
              </label>
              <input
                id="texp-end"
                name="endDate"
                placeholder="e.g. Present"
                value={form.endDate}
                onChange={handleChange}
              />
            </div>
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
              {saving ? "Saving..." : initialData ? "Update Experience" : "Add Experience"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExperienceModal;
