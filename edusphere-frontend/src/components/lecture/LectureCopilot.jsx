import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Send,
  BookOpen,
  BookmarkPlus,
  Check,
  RefreshCw,
  RotateCw,
  HelpCircle as QuestionIcon
} from "lucide-react";
import api from "../../api/api";
import { getLectureCopilot, getOllamaStatus } from "../../api/aiApi";
import "./LectureCopilot.css";

const formatTime = (secs) => {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
};

const LectureCopilot = ({ courseId, lectureId, currentLecture, getCurrentTime, onSeek }) => {
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState("SUMMARY"); // SUMMARY, EXPLAIN, FLASHCARDS
  const [summaryData, setSummaryData] = useState(null);
  const [explanationData, setExplanationData] = useState(null);
  const [flashcardData, setFlashcardData] = useState(null);

  // 3D Flashcard flip state
  const [flippedCards, setFlippedCards] = useState({});

  const [query, setQuery] = useState("");
  const [savedNotes, setSavedNotes] = useState({});
  const [ollamaInfo, setOllamaInfo] = useState({ available: false, host: "", model: "" });

  useEffect(() => {
    getOllamaStatus().then((info) => {
      if (info) setOllamaInfo(info);
    });
  }, []);

  useEffect(() => {
    if (lectureId) {
      setSummaryData(null);
      setExplanationData(null);
      setFlashcardData(null);
      setFlippedCards({});
      handleFetchSummary();
    }
  }, [lectureId]);

  const handleFetchSummary = async () => {
    setActiveMode("SUMMARY");
    if (summaryData) return;
    setLoading(true);
    try {
      const res = await getLectureCopilot({
        courseId,
        lectureId,
        action: "SUMMARY",
      });
      setSummaryData(res);
    } catch (err) {
      console.error("AI summary error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await getLectureCopilot({
        courseId,
        lectureId,
        action: "EXPLAIN",
        query: query.trim(),
      });
      setExplanationData(res);
      setActiveMode("EXPLAIN");
    } catch (err) {
      console.error("AI explanation error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchFlashcards = async () => {
    setActiveMode("FLASHCARDS");
    if (flashcardData) return;
    setLoading(true);
    try {
      const res = await getLectureCopilot({
        courseId,
        lectureId,
        action: "FLASHCARDS",
      });
      setFlashcardData(res);
      setFlippedCards({});
    } catch (err) {
      console.error("AI flashcards error", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCardFlip = (cardKey) => {
    setFlippedCards((prev) => ({
      ...prev,
      [cardKey]: !prev[cardKey],
    }));
  };

  const handleSaveToNotes = async (noteKey, text, e) => {
    if (e) e.stopPropagation();
    const currentSecs = getCurrentTime ? getCurrentTime() : 0;
    try {
      await api.post(`/courses/lectures/${lectureId}/notes`, {
        timestampSeconds: currentSecs,
        content: `[AI Note @ ${formatTime(currentSecs)}]: ${text}`,
      });
      setSavedNotes((prev) => ({ ...prev, [noteKey]: true }));
      setTimeout(() => {
        setSavedNotes((prev) => ({ ...prev, [noteKey]: false }));
      }, 3000);
    } catch (err) {
      console.error("Failed to save AI note", err);
    }
  };

  const cardsList = flashcardData?.flashcards || [];

  return (
    <div className="ai-copilot-container">
      {/* Sleek, Minimal Control Bar (Single Row, Zero Clutter) */}
      <div className="ai-minimal-topbar">
        <div className="ai-segmented-tabs">
          <button
            className={`ai-seg-tab ${activeMode === "SUMMARY" ? "active" : ""}`}
            onClick={handleFetchSummary}
            disabled={loading}
          >
            <BookOpen size={13} />
            <span>Summary</span>
          </button>

          <button
            className={`ai-seg-tab ${activeMode === "EXPLAIN" ? "active" : ""}`}
            onClick={() => setActiveMode("EXPLAIN")}
          >
            <QuestionIcon size={13} />
            <span>Ask AI</span>
          </button>

          <button
            className={`ai-seg-tab ${activeMode === "FLASHCARDS" ? "active" : ""}`}
            onClick={handleFetchFlashcards}
            disabled={loading}
          >
            <Sparkles size={13} />
            <span>Flashcards ({cardsList.length || 3})</span>
          </button>
        </div>

        <div className="ai-minimal-status">
          <span className={`status-indicator-dot ${ollamaInfo.available ? "online" : "local"}`}></span>
          <span className="status-indicator-text">
            {ollamaInfo.available ? `Ollama (${ollamaInfo.model})` : "Local AI"}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="ai-copilot-body">
        {loading && (
          <div className="ai-copilot-loading">
            <RefreshCw size={20} className="spin" />
            <p>Analyzing lecture content...</p>
          </div>
        )}

        {/* 1. SUMMARY MODE */}
        {!loading && activeMode === "SUMMARY" && summaryData && (
          <div className="ai-summary-view">
            <div className="ai-card ai-overview-card">
              <div className="ai-card-header">
                <h4>Executive Overview</h4>
                <button
                  className="ai-save-btn"
                  onClick={() => handleSaveToNotes("summary_main", summaryData.summary)}
                >
                  {savedNotes["summary_main"] ? (
                    <>
                      <Check size={13} className="text-emerald-500" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus size={13} />
                      <span>Save Note</span>
                    </>
                  )}
                </button>
              </div>
              <p className="ai-card-text">{summaryData.summary}</p>
            </div>

            {summaryData.takeaways && (
              <div className="ai-card ai-takeaways-card">
                <h4>Key Takeaways</h4>
                <ul className="ai-takeaways-list">
                  {summaryData.takeaways.map((point, idx) => (
                    <li key={idx} className="ai-takeaway-item">
                      <span>{point}</span>
                      <button
                        className="ai-item-save-btn"
                        title="Save to timestamped notes"
                        onClick={(e) => handleSaveToNotes(`takeaway_${idx}`, point, e)}
                      >
                        {savedNotes[`takeaway_${idx}`] ? (
                          <Check size={13} color="#10b981" />
                        ) : (
                          <BookmarkPlus size={13} />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {summaryData.cheatSheet && (
              <div className="ai-cheatsheet-banner">
                <strong>Quick Tip:</strong> {summaryData.cheatSheet}
              </div>
            )}
          </div>
        )}

        {/* 2. EXPLAIN / ASK QUESTION MODE */}
        {!loading && activeMode === "EXPLAIN" && (
          <div className="ai-explain-view">
            <form onSubmit={handleAskQuestion} className="ai-question-form">
              <input
                type="text"
                placeholder="Ask a question about this lecture..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="ai-question-input"
              />
              <button
                type="submit"
                disabled={!query.trim() || loading}
                className="ai-question-submit"
              >
                <Send size={14} />
                <span>Ask</span>
              </button>
            </form>

            {explanationData ? (
              <div className="ai-card ai-explanation-card">
                <div className="ai-card-header">
                  <div className="ai-query-badge">
                    <strong>Q:</strong> {explanationData.query}
                  </div>
                  <button
                    className="ai-save-btn"
                    onClick={(e) => handleSaveToNotes("explain_res", explanationData.explanation, e)}
                  >
                    {savedNotes["explain_res"] ? (
                      <>
                        <Check size={13} className="text-emerald-500" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus size={13} />
                        <span>Save Note</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="ai-card-content pre-wrap">
                  {explanationData.explanation}
                </div>
              </div>
            ) : (
              <div className="ai-prompt-starters">
                <p>Quick Prompts:</p>
                <div className="ai-starter-chips">
                  <button onClick={() => setQuery("Explain the core concept simply")}>
                    "Explain core concept simply"
                  </button>
                  <button onClick={() => setQuery("What are common pitfalls in this topic?")}>
                    "Common pitfalls to avoid"
                  </button>
                  <button onClick={() => setQuery("Give a real-world enterprise example")}>
                    "Real-world enterprise example"
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. MINIMALIST 3D FLASHCARDS (SINGLE ROW) */}
        {!loading && activeMode === "FLASHCARDS" && flashcardData && (
          <div className="fc-minimal-row">
            {cardsList.map((card, idx) => {
              const isFlipped = flippedCards[`card_${idx}`];
              return (
                <div
                  key={card.id || idx}
                  className="fc-scene"
                  onClick={() => toggleCardFlip(`card_${idx}`)}
                >
                  <div className={`fc-card ${isFlipped ? "flipped" : ""}`}>
                    {/* FRONT: QUESTION */}
                    <div className="fc-face fc-front">
                      <div className="fc-top">
                        <span className="fc-index">CARD 0{idx + 1}</span>
                        <span className="fc-badge-concept">
                          <span className="fc-dot"></span>
                          Key Concept
                        </span>
                      </div>

                      <div className="fc-body">
                        <p className="fc-question">{card.question}</p>
                      </div>

                      <div className="fc-footer">
                        <div className="fc-flip-pill">
                          <RotateCw size={13} className="spin-hover" />
                          <span>Click to Flip & Reveal</span>
                        </div>
                      </div>
                    </div>

                    {/* BACK: ANSWER */}
                    <div className="fc-face fc-back">
                      <div className="fc-top">
                        <span className="fc-index back">CARD 0{idx + 1}</span>
                        <span className="fc-badge-answer">
                          <span className="fc-dot-green"></span>
                          Answer
                        </span>
                      </div>

                      <div className="fc-body">
                        <p className="fc-answer">{card.answer}</p>
                      </div>

                      <div className="fc-footer back-footer">
                        <button
                          className="fc-note-btn"
                          onClick={(e) =>
                            handleSaveToNotes(
                              `fc_${idx}`,
                              `Q: ${card.question} -> A: ${card.answer}`,
                              e
                            )
                          }
                        >
                          {savedNotes[`fc_${idx}`] ? (
                            <>
                              <Check size={13} color="#10b981" />
                              <span>Saved!</span>
                            </>
                          ) : (
                            <>
                              <BookmarkPlus size={13} />
                              <span>Save to Notes</span>
                            </>
                          )}
                        </button>
                        <div className="fc-flip-pill back-flip">
                          <RotateCw size={12} />
                          <span>Flip Back</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LectureCopilot;
