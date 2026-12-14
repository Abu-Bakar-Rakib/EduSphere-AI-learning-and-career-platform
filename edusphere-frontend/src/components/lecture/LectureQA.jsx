import React, { useState, useEffect } from "react";
import api from "../../api/api";
import {
  MessageSquare,
  Send,
  CheckCircle,
  HelpCircle,
  ThumbsUp,
  User,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import "./LectureInteractive.css";

const LectureQA = ({ courseId, lectureId, currentLecture }) => {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAskForm, setShowAskForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [replyText, setReplyText] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);

  const loadDiscussions = async () => {
    try {
      const res = await api.get(`/courses/${courseId}/discussions`);
      setDiscussions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to load discussions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      loadDiscussions();
    }
  }, [courseId, lectureId]);

  const handleCreateDiscussion = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/courses/${courseId}/discussions`, {
        lectureId: lectureId || null,
        title: newTitle.trim(),
        content: newContent.trim(),
      });
      setNewTitle("");
      setNewContent("");
      setShowAskForm(false);
      loadDiscussions();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to post question.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddReply = async (discussionId) => {
    const text = (replyText[discussionId] || "").trim();
    if (!text) return;
    try {
      await api.post(`/courses/discussions/${discussionId}/replies`, {
        content: text,
      });
      setReplyText((prev) => ({ ...prev, [discussionId]: "" }));
      setReplyingTo(null);
      loadDiscussions();
    } catch (err) {
      alert("Failed to submit reply.");
    }
  };

  const handleToggleResolve = async (discussionId) => {
    try {
      await api.post(`/courses/discussions/${discussionId}/resolve`);
      loadDiscussions();
    } catch (err) {
      console.error("Resolve error", err);
    }
  };

  return (
    <div className="lq-wrapper">
      <div className="lq-top-bar">
        <div>
          <h3>Questions & Discussion</h3>
          <p>Ask questions or collaborate with instructors and classmates.</p>
        </div>
        <button
          className="lq-btn-ask"
          onClick={() => setShowAskForm((v) => !v)}
        >
          <HelpCircle size={16} />
          <span>{showAskForm ? "Close Form" : "Ask a Question"}</span>
        </button>
      </div>

      {/* ASK FORM */}
      {showAskForm && (
        <form className="lq-ask-card" onSubmit={handleCreateDiscussion}>
          <h4>Ask a new question</h4>
          <input
            type="text"
            placeholder="e.g. How does the indexing syntax work in this section?"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="lq-input-title"
            required
          />
          <textarea
            placeholder="Describe what you tried or what part of the lesson you'd like clarification on..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="lq-textarea-content"
            rows={3}
            required
          />
          <div className="lq-form-actions">
            <span className="lq-tag-context">
              Tagged: {currentLecture?.title || "Course Lesson"}
            </span>
            <button
              type="submit"
              className="lq-btn-submit"
              disabled={submitting}
            >
              <Send size={15} />
              <span>{submitting ? "Posting..." : "Post Question"}</span>
            </button>
          </div>
        </form>
      )}

      {/* DISCUSSIONS LIST */}
      {loading ? (
        <div className="lq-loading">Loading discussions...</div>
      ) : discussions.length === 0 ? (
        <div className="lq-empty-state">
          <MessageSquare size={36} className="lq-empty-icon" />
          <h4>No questions yet</h4>
          <p>Be the first to ask a question or start a discussion on this lesson!</p>
        </div>
      ) : (
        <div className="lq-list">
          {discussions.map((disc) => {
            const dId = disc.id || disc.discussionId;
            const replies = disc.replies || [];

            return (
              <div
                key={dId}
                className={`lq-disc-card ${disc.is_resolved ? "resolved" : ""}`}
              >
                <div className="lq-disc-header">
                  <div className="lq-author-info">
                    <div className="lq-author-avatar">
                      {disc.userName ? disc.userName[0].toUpperCase() : "U"}
                    </div>
                    <div>
                      <span className="lq-author-name">{disc.userName}</span>
                      <span className="lq-author-role">{disc.userRole}</span>
                    </div>
                  </div>

                  <div className="lq-disc-tags">
                    {disc.is_resolved ? (
                      <span className="lq-badge-resolved">
                        <CheckCircle size={13} />
                        <span>Resolved</span>
                      </span>
                    ) : (
                      <button
                        className="lq-btn-resolve-toggle"
                        onClick={() => handleToggleResolve(dId)}
                        title="Mark question as resolved"
                      >
                        <CheckCircle size={13} />
                        <span>Mark Resolved</span>
                      </button>
                    )}
                  </div>
                </div>

                <h4 className="lq-disc-title">{disc.title}</h4>
                <p className="lq-disc-content">{disc.content}</p>

                {/* REPLIES SECTION */}
                <div className="lq-replies-wrap">
                  {replies.map((rep) => (
                    <div
                      key={rep.id}
                      className={`lq-reply-card ${
                        rep.isInstructor ? "instructor-answer" : ""
                      }`}
                    >
                      <div className="lq-reply-header">
                        <div className="lq-reply-author">
                          <span className="lq-reply-name">{rep.userName}</span>
                          {rep.isInstructor && (
                            <span className="lq-instructor-tag">
                              Instructor
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="lq-reply-body">{rep.content}</div>
                    </div>
                  ))}

                  {/* REPLY INPUT */}
                  <div className="lq-reply-box">
                    <input
                      type="text"
                      placeholder="Write a helpful reply..."
                      value={replyText[dId] || ""}
                      onChange={(e) =>
                        setReplyText({ ...replyText, [dId]: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddReply(dId);
                      }}
                      className="lq-reply-input"
                    />
                    <button
                      className="lq-reply-btn"
                      onClick={() => handleAddReply(dId)}
                    >
                      <Send size={14} />
                      <span>Reply</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LectureQA;
