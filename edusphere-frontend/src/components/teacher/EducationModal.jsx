import React, { useState, useEffect } from "react";
import { X, GraduationCap, Building2, BookOpen, Calendar, AlertCircle } from "lucide-react";
import "./EducationModal.css";

const EducationModal = ({ initialData, onClose, onSave }) => {
  const [form, setForm] = useState({
    institution: "",
    degree: "",
    major: "",
    startDate: "",
    endDate: "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        institution: initialData.institution || "",
        degree: initialData.degree || "",
        major: initialData.major || "",
        startDate: initialData.startDate || initialData.start_date || "",
        endDate: initialData.endDate || initialData.end_date || (initialData.year ? String(initialData.year) : ""),
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.institution.trim() || !form.degree.trim()) {
      setError("Institution and Degree title are required.");
      return;
    }

    try {
      setSaving(true);
      await onSave(form);
      onClose();
    } catch (err) {
      console.error("Save education error:", err);
      setError("Failed to save education record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="teacher-edu-backdrop" onClick={onClose}>
      <div className="teacher-edu-modal" onClick={(e) => e.stopPropagation()}>
        <div className="teacher-modal-header">
          <div className="modal-title-with-icon">
            <GraduationCap size={20} className="header-icon" />
            <h3>{initialData ? "Edit Education" : "Add Education"}</h3>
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
            <label htmlFor="tedu-inst">
              <Building2 size={14} /> Institution / University *
            </label>
            <input
              id="tedu-inst"
              name="institution"
              placeholder="e.g. Stanford University"
              value={form.institution}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="tedu-degree">
                <GraduationCap size={14} /> Degree / Qualification *
              </label>
              <input
                id="tedu-degree"
                name="degree"
                placeholder="e.g. Master of Science"
                value={form.degree}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tedu-major">
                <BookOpen size={14} /> Major / Field of Study
              </label>
              <input
                id="tedu-major"
                name="major"
                placeholder="e.g. Computer Science"
                value={form.major}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="tedu-start">
                <Calendar size={14} /> Start Year / Date
              </label>
              <input
                id="tedu-start"
                name="startDate"
                placeholder="e.g. 2016"
                value={form.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="tedu-end">
                <Calendar size={14} /> End Year (or Present)
              </label>
              <input
                id="tedu-end"
                name="endDate"
                placeholder="e.g. 2020 or Present"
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
              {saving ? "Saving..." : initialData ? "Update Education" : "Add Education"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EducationModal;
