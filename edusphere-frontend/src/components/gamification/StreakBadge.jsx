import React, { useState, useEffect } from "react";
import { Flame } from "lucide-react";
import api from "../../api/api";
import "./Gamification.css";

const StreakBadge = () => {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const fetchStreak = async () => {
      try {
        const res = await api.get("/student/gamification/summary");
        setStreak(res.data?.currentStreak || 0);
      } catch (e) {
        // Silently ignore if not logged in or endpoint unavail
      }
    };
    fetchStreak();
  }, []);

  return (
    <div
      className={`gm-streak-pill ${streak > 0 ? "active" : ""}`}
      title={
        streak > 0
          ? `${streak} Day Learning Streak! Keep up the daily momentum!`
          : "Start a daily learning streak by watching a lecture or taking a quiz!"
      }
    >
      <Flame size={16} className={`gm-flame-icon ${streak > 0 ? "burning" : ""}`} />
      <span className="gm-streak-count">{streak}</span>
    </div>
  );
};

export default StreakBadge;
