import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Send, X, Bot, User, ArrowRight, Compass } from "lucide-react";
import { sendAiMessage } from "../api/aiApi";
import "./AiOverlay.css";

const QUICK_PROMPTS = [
  "Recommend a top Python course",
  "Show me industry mentors",
  "Computer Science roadmap",
];

function AiOverlay({ onClose }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hello! I am your EduSphere AI Career Advisor. I can analyze your goals, guide you to verified mentors, and recommend customized course pathways.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessage = async (customText) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg = { role: "user", text: textToSend };
    setMessages((m) => [...m, userMsg]);
    if (!customText) setInput("");
    setLoading(true);

    try {
      const data = await sendAiMessage(textToSend);
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          text: data.reply,
          action: data.actionType && data.actionType !== "NONE" ? data : null,
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "bot", text: "I'm temporarily having trouble connecting. Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (action) => {
    let payload = action.actionPayload;
    if (!payload || payload === "NONE") return;

    if (typeof payload === "string") {
      payload = payload.replace("/course-details/", "/course/");
    }

    if (action.actionType === "NAVIGATE") {
      navigate(payload);
      onClose();
    } else if (action.actionType === "SUGGEST_COURSE") {
      navigate(`/course/${payload}`);
      onClose();
    }
  };

  return (
    <div className="ed-ai-drawer">
      {/* HEADER */}
      <div className="ed-ai-header">
        <div className="ed-ai-brand">
          <div className="ed-ai-avatar">
            <Sparkles size={16} />
          </div>
          <div className="ed-ai-titles">
            <h4>EduSphere AI Advisor</h4>
            <span className="ed-ai-status">
              <span className="status-dot"></span> Live Assistant
            </span>
          </div>
        </div>
        <button className="ed-ai-close" onClick={onClose} aria-label="Close AI Assistant">
          <X size={18} />
        </button>
      </div>

      {/* CHAT MESSAGES BODY */}
      <div className="ed-ai-body">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`ed-ai-bubble-row ${m.role === "user" ? "user-row" : "bot-row"}`}
          >
            <div className={`ed-msg-avatar ${m.role}`}>
              {m.role === "user" ? <User size={13} /> : <Bot size={13} />}
            </div>

            <div className={`ed-ai-bubble ${m.role}`}>
              <p>{m.text}</p>
              {m.action && m.action.actionType !== "NONE" && m.action.actionPayload && (
                <button
                  className="ed-ai-action-chip"
                  onClick={() => handleAction(m.action)}
                >
                  <Compass size={13} />
                  <span>
                    {m.action.actionType === "NAVIGATE" ? "Explore Destination" : "View Course"}
                  </span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="ed-ai-bubble-row bot-row">
            <div className="ed-msg-avatar bot">
              <Bot size={13} />
            </div>
            <div className="ed-ai-bubble bot typing">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* QUICK SUGGESTIONS */}
      <div className="ed-ai-suggestions">
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            className="ed-suggestion-pill"
            onClick={() => sendMessage(prompt)}
            disabled={loading}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* INPUT BAR */}
      <form
        className="ed-ai-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
      >
        <input
          type="text"
          placeholder="Ask for advice, career paths, or courses..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="ed-ai-send-btn"
          disabled={!input.trim() || loading}
          aria-label="Send Message"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}

export default AiOverlay;
