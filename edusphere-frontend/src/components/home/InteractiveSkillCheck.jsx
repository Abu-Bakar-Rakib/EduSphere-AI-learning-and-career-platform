import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  Sparkles,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import "./InteractiveSkillCheck.css";

const QUESTIONS = [
  {
    id: 1,
    domain: "AI & Computer Vision",
    question: "Which Python library and data structure is standard for high-performance image matrix operations and tensor processing?",
    options: [
      { text: "Pandas DataFrame & CSV Parser", correct: false },
      { text: "OpenCV (cv2) & NumPy N-D Arrays", correct: true },
      { text: "HTML5 Canvas & Redux Toolkit", correct: false },
    ],
    explanation: "OpenCV processes image frames as optimized multidimensional NumPy arrays, allowing hardware-accelerated matrix transforms and convolution.",
    recommendCourse: "Computer Vision",
    searchQuery: "Computer Vision",
  },
  {
    id: 2,
    domain: "Full-Stack Web Architecture",
    question: "In scalable microservice systems, which component is best suited for asynchronous background task execution and job scheduling?",
    options: [
      { text: "Celery Workers with Redis Message Broker", correct: true },
      { text: "Synchronous HTTP Fetch in React render loop", correct: false },
      { text: "CSS Flexbox with client-side timers", correct: false },
    ],
    explanation: "Celery backed by Redis or RabbitMQ offloads long-running computations (video rendering, email dispatch, PDF generation) from the web server thread.",
    recommendCourse: "Web & Full-Stack",
    searchQuery: "Web & Full-Stack",
  },
  {
    id: 3,
    domain: "Cloud & Container Systems",
    question: "What is the primary benefit of multi-stage Docker builds in production software deployments?",
    options: [
      { text: "It doubles the final container image file size", correct: false },
      { text: "Minimizes attack surface and produces lean, production-only images", correct: true },
      { text: "Replaces the need for a Linux operating system kernel", correct: false },
    ],
    explanation: "Multi-stage builds separate compilation dependencies from the final runtime image, reducing image size from gigabytes to mere megabytes.",
    recommendCourse: "Cloud & DevOps",
    searchQuery: "DevOps",
  },
];

const InteractiveSkillCheck = () => {
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const q = QUESTIONS[currentIdx];

  const handleSelect = (idx) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    setShowExplanation(true);
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setShowExplanation(false);
    setCurrentIdx((prev) => (prev + 1) % QUESTIONS.length);
  };

  const isCorrect = selectedOpt !== null && q.options[selectedOpt]?.correct;

  return (
    <div className="isc-card">
      {/* CARD HEADER */}
      <div className="isc-card-top">
        <div className="isc-badge">
          <HelpCircle size={14} />
          <span>30-Second Skill Diagnostic</span>
        </div>
        <span className="isc-progress-tag">
          Question {currentIdx + 1} of {QUESTIONS.length}
        </span>
      </div>

      <div className="isc-domain-label">{q.domain}</div>
      <h3 className="isc-question">{q.question}</h3>

      {/* OPTIONS */}
      <div className="isc-options-stack">
        {q.options.map((opt, idx) => {
          const isSelected = selectedOpt === idx;
          let optStateClass = "";
          if (selectedOpt !== null) {
            if (opt.correct) optStateClass = "is-correct-opt";
            else if (isSelected) optStateClass = "is-wrong-opt";
          }

          return (
            <button
              key={idx}
              className={`isc-opt-btn ${isSelected ? "selected" : ""} ${optStateClass}`}
              onClick={() => handleSelect(idx)}
              disabled={selectedOpt !== null}
            >
              <div className="isc-opt-left">
                <span className="isc-opt-letter">{String.fromCharCode(65 + idx)}</span>
                <span className="isc-opt-text">{opt.text}</span>
              </div>
              <div className="isc-opt-right">
                {selectedOpt !== null && opt.correct && (
                  <CheckCircle2 size={16} className="text-emerald-500" />
                )}
                {selectedOpt !== null && isSelected && !opt.correct && (
                  <XCircle size={16} className="text-rose-500" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* RESULT EXPLANATION */}
      {showExplanation && (
        <div className={`isc-feedback-box ${isCorrect ? "correct" : "review"}`}>
          <div className="isc-feedback-header">
            {isCorrect ? (
              <>
                <Sparkles size={16} className="text-emerald-400" />
                <span className="font-bold text-emerald-400">Excellent! Spot-on answer.</span>
              </>
            ) : (
              <>
                <HelpCircle size={16} className="text-amber-400" />
                <span className="font-bold text-amber-400">Good attempt! Review the concept:</span>
              </>
            )}
          </div>
          <p className="isc-explanation-text">{q.explanation}</p>

          <div className="isc-action-row">
            <button
              className="isc-btn-recommend"
              onClick={() => navigate(`/browse?search=${encodeURIComponent(q.searchQuery)}`)}
            >
              <BookOpen size={14} />
              <span>Explore {q.recommendCourse} Track</span>
              <ArrowRight size={14} />
            </button>

            <button className="isc-btn-cycle" onClick={handleNext}>
              <RotateCcw size={13} />
              <span>Next Question</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveSkillCheck;
