import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import quizApi from "../../api/quizApi";
import { downloadCertificate } from "../../api/certificateApi";
import { downloadBlob } from "../../utils/downloadFile";
import {
  Award,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Upload,
  Trash2,
  FileText,
  Clock,
  Sparkles,
  HelpCircle,
  RotateCcw,
  Download
} from "lucide-react";
import "./QuizPage.css";

const QuizPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [uploading, setUploading] = useState({});
  const [downloadingCert, setDownloadingCert] = useState(false);

  const handleDownloadCertificate = async () => {
    setDownloadingCert(true);
    try {
      const res = await downloadCertificate(courseId);
      downloadBlob(res.data, `${quiz?.title || "Course"}-Certificate.pdf`);
    } catch (err) {
      console.error("Certificate download failed", err);
      alert("Failed to download certificate. Please ensure the course is completed or assessment is passed.");
    } finally {
      setDownloadingCert(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, [courseId]);

  const loadQuiz = async () => {
    try {
      const res = await quizApi.getQuizByCourseId(courseId);
      const formatted = {
        ...res.data,
        questions: (res.data.questions || []).map((q) => ({
          ...q,
          extraData:
            typeof q.extraData === "string"
              ? JSON.parse(q.extraData || "{}")
              : q.extraData || {},
        })),
      };
      setQuiz(formatted);
    } catch (err) {
      console.error("Failed to load quiz", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, value) => {
    if (result) return;
    setAnswers({
      ...answers,
      [questionId]: value,
    });
  };

  const handleFileUpload = async (questionId, file) => {
    setUploading({ ...uploading, [questionId]: true });
    try {
      const res = await quizApi.uploadAssignment(questionId, file);
      handleAnswerChange(questionId, res.data.id);
    } catch (err) {
      console.error("File upload failed", err);
      alert("File upload failed. Please try again.");
    } finally {
      setUploading({ ...uploading, [questionId]: false });
    }
  };

  const handleSubmit = async () => {
    const totalQuestions = quiz.questions.length;
    if (Object.keys(answers).length < totalQuestions) {
      alert("Please provide answers for all questions before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const submission = {
        courseId: parseInt(courseId),
        answers: Object.entries(answers).map(([qId, val]) => {
          const q = quiz.questions.find((quest) => quest.id === parseInt(qId));
          return {
            questionId: parseInt(qId),
            selectedOptionIndex: q.type === "MULTIPLE_CHOICE" ? val : null,
            textResponse: q.type === "FILL_IN_THE_BLANKS" ? val : null,
            matchingResponse: q.type === "MATCHING" ? val : null,
            assignmentSubmissionId: q.type === "FILE_SUBMISSION" ? val : null,
          };
        }),
      };
      const res = await quizApi.submitQuiz(submission);
      setResult(res.data);
    } catch (err) {
      console.error("Failed to submit quiz", err);
      alert("Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="qp-loading-container">
        <div className="qp-spinner"></div>
        <p>Loading course assessment questions...</p>
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="qp-empty-container">
        <HelpCircle size={48} className="qp-empty-icon" />
        <h2>No Assessment Available</h2>
        <p>The instructor has not published a quiz for this course yet.</p>
        <button className="qp-btn-primary" onClick={() => navigate(`/course/${courseId}`)}>
          Back to Course
        </button>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const totalCount = quiz.questions.length;
  const progressPercent = Math.round((answeredCount / totalCount) * 100);

  if (result) {
    return (
      <div className="qp-page">
        <div className="qp-result-wrapper">
          <div className={`qp-result-card ${result.passed ? "passed" : "failed"}`}>
            <div className="qp-result-badge-icon">
              {result.passed ? <Award size={48} /> : <AlertCircle size={48} />}
            </div>

            <h2>
              {result.status === "PENDING_REVIEW"
                ? "Assignment Submitted for Review"
                : result.passed
                ? "Congratulations! You Passed! 🎉"
                : "Keep Practicing!"}
            </h2>

            <div className="qp-score-box">
              <span className="qp-score-label">Final Score</span>
              <span className="qp-score-value">
                {result.correctAnswers ?? Math.round(((result.score || 0) / 100) * totalCount)} / {totalCount}
              </span>
              <span className="qp-score-percent">
                ({Math.round(result.score || 0)}%)
              </span>
            </div>

            <p className="qp-result-message">
              {result.status === "PENDING_REVIEW"
                ? "Your automated answers are scored, and project files have been delivered to your instructor for grading. You'll receive notification upon completion."
                : result.passed
                ? "Outstanding work! You have satisfied all curriculum competencies and qualified for your verified certificate of completion."
                : "You need at least 75% correct answers to pass and receive your certificate. Review course lectures and retake the quiz anytime."}
            </p>

            <div className="qp-result-actions">
              {result.passed && (
                <button
                  className="qp-btn-cert"
                  disabled={downloadingCert}
                  onClick={handleDownloadCertificate}
                >
                  <Download size={18} />
                  <span>{downloadingCert ? "Generating Certificate..." : "Download Official Certificate"}</span>
                </button>
              )}
              {result.passed && (
                <button
                  className="qp-btn-back"
                  onClick={() => navigate("/profile")}
                >
                  <Award size={16} />
                  <span>View in Student Dashboard</span>
                </button>
              )}
              <button className="qp-btn-retry" onClick={() => window.location.reload()}>
                <RotateCcw size={16} />
                <span>{result.passed ? "Retake for Practice" : "Try Again"}</span>
              </button>
              <button
                className="qp-btn-back"
                onClick={() => navigate(`/course/${courseId}`)}
              >
                Back to Course Overview
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="qp-page">
      <div className="qp-container">
        {/* HEADER */}
        <div className="qp-header">
          <button className="qp-back-link" onClick={() => navigate(`/course/${courseId}`)}>
            <ArrowLeft size={16} />
            <span>Exit Assessment</span>
          </button>
          <h1>Course Competency Assessment</h1>
          <p>
            Demonstrate your mastery across all lecture concepts to qualify for your official certificate.
          </p>

          {/* PROGRESS BAR */}
          <div className="qp-progress-banner">
            <div className="qp-progress-labels">
              <span>Progress: {answeredCount} of {totalCount} Questions Answered</span>
              <span className="qp-pct">{progressPercent}%</span>
            </div>
            <div className="qp-progress-track">
              <div
                className="qp-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* QUESTIONS STACK */}
        <div className="qp-questions-stack">
          {quiz.questions.map((q, index) => {
            const isAnswered = answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== "";

            return (
              <div
                key={q.id}
                className={`qp-question-card ${isAnswered ? "answered" : ""}`}
              >
                <div className="qp-question-header">
                  <span className="qp-q-num">Question {index + 1}</span>
                  <span className="qp-q-type">
                    {q.type.replace(/_/g, " ")}
                  </span>
                </div>

                <h3 className="qp-question-text">{q.questionText}</h3>

                {/* 1. MULTIPLE CHOICE */}
                {q.type === "MULTIPLE_CHOICE" && (
                  <div className="qp-options-group">
                    {q.options.map((option, idx) => (
                      <label
                        key={idx}
                        className={`qp-option-row ${answers[q.id] === idx ? "selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name={`question-${q.id}`}
                          checked={answers[q.id] === idx}
                          onChange={() => handleAnswerChange(q.id, idx)}
                        />
                        <span className="qp-option-index">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="qp-option-text">{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* 2. MATCHING */}
                {q.type === "MATCHING" && (
                  <div className="qp-matching-matrix">
                    {Object.keys(q.extraData.pairs || {}).map((key, kIdx) => (
                      <div key={kIdx} className="qp-match-item">
                        <span className="qp-match-key">{key}</span>
                        <select
                          className="qp-match-select"
                          value={answers[q.id]?.[key] || ""}
                          onChange={(e) => {
                            const currentMatch = answers[q.id] || {};
                            handleAnswerChange(q.id, {
                              ...currentMatch,
                              [key]: e.target.value,
                            });
                          }}
                        >
                          <option value="">Select Corresponding Match...</option>
                          {Object.values(q.extraData.pairs).map((v, vIdx) => (
                            <option key={vIdx} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. FILL IN THE BLANKS */}
                {q.type === "FILL_IN_THE_BLANKS" && (
                  <div className="qp-blanks-box">
                    <input
                      type="text"
                      placeholder="Type your answer (separate multiple answers with commas)..."
                      value={answers[q.id] || ""}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      className="qp-blank-input"
                    />
                    <span className="qp-blank-hint">
                      Enter each term in sequence, separated by commas.
                    </span>
                  </div>
                )}

                {/* 4. FILE SUBMISSION */}
                {q.type === "FILE_SUBMISSION" && (
                  <div className="qp-file-box">
                    {answers[q.id] ? (
                      <div className="qp-file-uploaded">
                        <CheckCircle2 size={20} className="qp-file-check" />
                        <span>Assignment project delivered (Ref: {answers[q.id]})</span>
                        <button
                          type="button"
                          onClick={() => handleAnswerChange(q.id, null)}
                          className="qp-btn-remove-file"
                          title="Remove upload"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ) : (
                      <label className="qp-file-dropzone">
                        <Upload size={28} className="qp-upload-icon" />
                        <span>Click to attach assignment file (ZIP, PDF, or code)</span>
                        <input
                          type="file"
                          onChange={(e) => handleFileUpload(q.id, e.target.files[0])}
                          disabled={uploading[q.id]}
                          style={{ display: "none" }}
                        />
                        {uploading[q.id] && (
                          <span className="qp-uploading-tag">Uploading...</span>
                        )}
                      </label>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* STICKY FOOTER SUBMISSION BAR */}
        <div className="qp-sticky-footer">
          <div className="qp-footer-summary">
            <span>{answeredCount} of {totalCount} Completed</span>
            {answeredCount < totalCount && (
              <span className="qp-unanswered-warn">
                ({totalCount - answeredCount} remaining)
              </span>
            )}
          </div>
          <button
            className="qp-btn-submit"
            onClick={handleSubmit}
            disabled={submitting || Object.values(uploading).some((u) => u)}
          >
            {submitting ? "Evaluating..." : "Submit Assessment"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
