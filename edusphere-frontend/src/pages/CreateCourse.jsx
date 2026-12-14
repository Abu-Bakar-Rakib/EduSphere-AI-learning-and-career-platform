import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { createCourse } from "../api/teacherCourseApi";
import AiCourseArchitectModal from "../components/teacher/AiCourseArchitectModal";
import "./CreateCourse.css";

const CreateCourse = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAiModal, setShowAiModal] = useState(false);

  const handleApplyCurriculum = (blueprint) => {
    setForm((prev) => ({
      ...prev,
      title: blueprint.title || prev.title,
      description: blueprint.description || prev.description,
      price: blueprint.suggestedPrice !== undefined ? blueprint.suggestedPrice : prev.price,
      category: blueprint.category || prev.category,
    }));
  };


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async () => {
    if (!form.title || !form.category) {
      setError("Title and category are required");
      return;
    }

    try {
      setLoading(true);

      await createCourse({
        title: form.title,
        description: form.description,
        price: form.price || 0,
        category: form.category,
      });

      // ✅ After creation → manage lectures
      navigate("/teacher/courses");
    } catch (err) {
      setError("Failed to create course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-course-page">
      <div className="create-course-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2>Create New Course</h2>
            <p className="subtitle">
              Start with basic information. You can add lectures later.
            </p>
          </div>
          <button
            type="button"
            className="ai-architect-trigger-btn"
            onClick={() => setShowAiModal(true)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 16px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #4f46e5 0%, #a855f7 100%)",
              color: "#ffffff",
              border: "none",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
              transition: "transform 0.2s"
            }}
          >
            <Sparkles size={16} />
            <span>✨ AI Course Architect</span>
          </button>
        </div>

        <AiCourseArchitectModal
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
          onApplyCurriculum={handleApplyCurriculum}
        />


        <input
          name="title"
          placeholder="Course Title *"
          value={form.title}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Short Description"
          value={form.description}
          onChange={handleChange}
        />

        <input
          name="price"
          type="number"
          placeholder="Price (0 for free)"
          value={form.price}
          onChange={handleChange}
        />

        <select name="category" value={form.category} onChange={handleChange}>
          <option value="">Select Category *</option>
          <option value="Web & Full-Stack">Web & Full-Stack</option>
          <option value="AI & Machine Learning">AI & Machine Learning</option>
          <option value="Cloud & DevOps">Cloud & DevOps</option>
          <option value="Cybersecurity">Cybersecurity</option>
          <option value="Data Science & SQL">Data Science & SQL</option>
          <option value="System Architecture">System Architecture</option>
          <option value="Web Development">Web Development</option>
          <option value="Frontend Development">Frontend Development</option>
          <option value="Backend Development">Backend Development</option>
          <option value="DevOps & Cloud">DevOps & Cloud</option>
          <option value="Data Science">Data Science</option>
          <option value="Software Engineering">Software Engineering</option>
          <option value="Mobile App Development">Mobile App Development</option>
          <option value="Game Development">Game Development</option>
          <option value="Blockchain & Web3">Blockchain & Web3</option>
        </select>

        {error && <p className="error-text">{error}</p>}

        <div className="actions">
          <button className="btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>

          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Course"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCourse;
