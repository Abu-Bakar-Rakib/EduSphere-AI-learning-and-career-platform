import React from "react";
import {
  Award,
  PlayCircle,
  GraduationCap,
  BookOpen,
  Flame,
  Lock,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import "./Gamification.css";

const iconMap = {
  "play-circle": PlayCircle,
  "award": Award,
  "graduation-cap": GraduationCap,
  "book-open": BookOpen,
  "flame": Flame,
};

const BadgesShowcase = ({ badges = [], unlockedCount = 0, totalCount = 5 }) => {
  const percentage = Math.round((unlockedCount / (totalCount || 1)) * 100);

  return (
    <div className="gm-badges-card">
      <div className="gm-badges-header">
        <div className="gm-badges-title-wrap">
          <Award size={20} className="gm-icon-gold" />
          <div>
            <h4>Milestones & Trophies</h4>
            <p className="gm-badges-sub">
              {unlockedCount} of {totalCount} Badges Unlocked ({percentage}%)
            </p>
          </div>
        </div>

        <div className="gm-progress-bar-wrap">
          <div className="gm-progress-fill" style={{ width: `${percentage}%` }} />
        </div>
      </div>

      <div className="gm-badges-grid">
        {badges.map((b) => {
          const IconComponent = iconMap[b.icon] || Award;
          const isUnlocked = Boolean(b.unlocked);

          return (
            <div
              key={b.key}
              className={`gm-badge-item ${isUnlocked ? "unlocked" : "locked"}`}
              title={b.description}
            >
              <div className="gm-badge-icon-box">
                <IconComponent size={24} className="gm-badge-svg" />
                {!isUnlocked && (
                  <div className="gm-lock-overlay">
                    <Lock size={12} />
                  </div>
                )}
              </div>

              <div className="gm-badge-info">
                <div className="gm-badge-name-row">
                  <span className="gm-badge-name">{b.title}</span>
                  {isUnlocked && <CheckCircle2 size={13} className="gm-check-icon" />}
                </div>
                <p className="gm-badge-desc">{b.description}</p>
                {isUnlocked && b.awardedAt && (
                  <span className="gm-unlocked-date">Unlocked {b.awardedAt}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BadgesShowcase;
