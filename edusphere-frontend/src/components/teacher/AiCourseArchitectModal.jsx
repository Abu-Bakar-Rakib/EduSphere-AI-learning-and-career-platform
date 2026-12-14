import React, { useState } from "react";
import { Sparkles, X, Check, RefreshCw, Layers, ArrowRight } from "lucide-react";
import { generateCurriculum, getOllamaStatus } from "../../api/aiApi";
import "./AiCourseArchitectModal.css";

const AiCourseArchitectModal = ({ isOpen, onClose, onApplyCurriculum }) => {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Intermediate");
  const [audience, setAudience] = useState("Developers & Students");
  const [loading, setLoading] = useState(false);
  const [generatedData, setGeneratedData] = useState(null);

  if (!isOpen) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    try {
      const data = await generateCurriculum({
        topic: topic.trim(),
        level,
        targetAudience: audience,
      });
      setGeneratedData(data);
    } catch (err) {
      console.error("AI curriculum generation failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!generatedData) return;
    onApplyCurriculum(generatedData);
    onClose();
  };

  return (
    <div className="ai-modal-overlay">
      <div className="ai-modal-content">
        <div className="ai-modal-header">
          <div className="ai-modal-title">
            <div className="ai-modal-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <h3>AI Course Architect</h3>
              <p>Generate a complete syllabus, modules, and course outline in seconds</p>
            </div>
          </div>
          <button className="ai-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="ai-modal-body">
          {/* Input Form */}
          <form onSubmit={handleGenerate} className="ai-arch-form">
            <div className="ai-form-group">
              <label>What topic do you want to teach? *</label>
              <input
                type="text"
                placeholder="e.g. Cloud-Native Microservices with Docker & Kubernetes"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
              />
            </div>

            <div className="ai-form-row">
              <div className="ai-form-group">
                <label>Skill Level</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="All Levels">All Levels</option>
                </select>
              </div>

              <div className="ai-form-group">
                <label>Target Audience</label>
                <input
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="e.g. CS Graduates & Frontend devs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="ai-generate-submit-btn"
              disabled={!topic.trim() || loading}
            >
              {loading ? (
                <>
                  <RefreshCw size={16} className="spin" />
                  <span>AI Architect is Designing Curriculum...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Generate Syllabus with AI</span>
                </>
              )}
            </button>
          </form>

          {/* Generated Preview */}
          {generatedData && (
            <div className="ai-preview-container">
              <div className="ai-preview-header">
                <h4>✨ Generated Course Blueprint</h4>
                <button className="ai-apply-btn" onClick={handleApply}>
                  <Check size={16} />
                  <span>Apply to Course Form</span>
                </button>
              </div>

              <div className="ai-preview-meta">
                <div className="ai-preview-meta-item">
                  <span className="label">Title:</span>
                  <span className="value">{generatedData.title}</span>
                </div>
                <div className="ai-preview-meta-item">
                  <span className="label">Category:</span>
                  <span className="value tag">{generatedData.category}</span>
                </div>
                <div className="ai-preview-meta-item">
                  <span className="label">Price:</span>
                  <span className="value">${generatedData.suggestedPrice}</span>
                </div>
              </div>

              <div className="ai-preview-lectures">
                <h5>Structured Lecture Plan ({generatedData.lectures?.length || 0} Modules):</h5>
                <div className="ai-lectures-list">
                  {generatedData.lectures?.map((lec, idx) => (
                    <div key={idx} className="ai-preview-lec-item">
                      <div className="ai-lec-index">
                        <Layers size={14} />
                      </div>
                      <div className="ai-lec-details">
                        <strong>{lec.title}</strong>
                        <p>{lec.description}</p>
                      </div>
                      <div className="ai-lec-duration">
                        ~{lec.durationMinutes} mins
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiCourseArchitectModal;
