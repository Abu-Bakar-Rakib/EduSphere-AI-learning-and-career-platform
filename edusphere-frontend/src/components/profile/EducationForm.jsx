import React, { useEffect, useState } from "react";
import { GraduationCap, Building2, BookOpen, Calendar, Award, X } from "lucide-react";

const EducationForm = ({ initialData, onSubmit, onCancel }) => {
  const [form, setForm] = useState({
    type: "",
    instituteName: "",
    department: "",
    degree: "",
    group: "",
    startYear: "",
    endYear: "",
    gpa: "",
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        type: initialData.type || initialData.degree || "",
        instituteName: initialData.instituteName || initialData.institution || "",
        department: initialData.department || "",
        degree: initialData.degree || "",
        group: initialData.group || "",
        startYear: initialData.startYear || initialData.start_year || "",
        endYear: initialData.endYear || initialData.end_year || (initialData.year ? String(initialData.year) : ""),
        gpa: initialData.gpa || "",
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 45 }, (_, i) => currentYear + 4 - i);

  return (
    <form className="education-form" onSubmit={handleSubmit}>
      <div className="edu-form-header">
        <div className="edu-form-title-group">
          <GraduationCap size={22} className="edu-icon" />
          <h3>{initialData ? "Edit Education" : "Add Education"}</h3>
        </div>
        {onCancel && (
          <button type="button" className="edu-close-btn" onClick={onCancel}>
            <X size={18} />
          </button>
        )}
      </div>

      <div className="edu-form-grid">
        <div className="edu-form-group">
          <label htmlFor="edu-type">Degree Level / Type *</label>
          <select
            id="edu-type"
            name="type"
            value={form.type}
            onChange={handleChange}
            required
          >
            <option value="">Select Level</option>
            <option value="Bachelor's Degree">Bachelor's Degree</option>
            <option value="Master's Degree">Master's Degree</option>
            <option value="PhD / Doctorate">PhD / Doctorate</option>
            <option value="Associate Degree">Associate Degree</option>
            <option value="High School / College">High School / College</option>
            <option value="Diploma / Certificate">Diploma / Certificate</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="edu-form-group">
          <label htmlFor="edu-inst">Institute / University Name *</label>
          <input
            id="edu-inst"
            name="instituteName"
            placeholder="e.g. University of Dhaka"
            value={form.instituteName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edu-form-group">
          <label htmlFor="edu-dept">Major / Department</label>
          <input
            id="edu-dept"
            name="department"
            placeholder="e.g. Computer Science & Engineering"
            value={form.department}
            onChange={handleChange}
          />
        </div>

        <div className="edu-form-group">
          <label htmlFor="edu-degree">Degree Title</label>
          <input
            id="edu-degree"
            name="degree"
            placeholder="e.g. B.Sc in CSE"
            value={form.degree}
            onChange={handleChange}
          />
        </div>

        <div className="edu-form-row">
          <div className="edu-form-group">
            <label htmlFor="edu-start">Start Year *</label>
            <select
              id="edu-start"
              name="startYear"
              value={form.startYear}
              onChange={handleChange}
              required
            >
              <option value="">Select Year</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="edu-form-group">
            <label htmlFor="edu-end">End Year (or Present)</label>
            <select
              id="edu-end"
              name="endYear"
              value={form.endYear}
              onChange={handleChange}
            >
              <option value="">Present / In Progress</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="edu-form-group">
          <label htmlFor="edu-gpa">Grade / GPA (Optional)</label>
          <input
            id="edu-gpa"
            name="gpa"
            placeholder="e.g. 3.85 / 4.00"
            value={form.gpa}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="edu-form-actions">
        <button type="button" className="btn-cancel" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-save">
          {initialData ? "Update Education" : "Add Education"}
        </button>
      </div>
    </form>
  );
};

export default EducationForm;
