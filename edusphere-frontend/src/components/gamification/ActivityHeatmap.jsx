import React, { useMemo } from "react";
import { Calendar, Flame } from "lucide-react";
import "./Gamification.css";

const ActivityHeatmap = ({ heatmapData = {}, currentStreak = 0, longestStreak = 0 }) => {
  // Generate the last 20 weeks (140 days) for a crisp, high-density display
  const days = useMemo(() => {
    const list = [];
    const today = new Date();
    // Start from 140 days ago
    for (let i = 139; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateKey = d.toISOString().split("T")[0];
      const count = heatmapData[dateKey] || 0;
      list.push({
        date: dateKey,
        dayOfWeek: d.getDay(),
        count,
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      });
    }
    return list;
  }, [heatmapData]);

  // Group into columns of 7 days
  const weeks = useMemo(() => {
    const cols = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  const getColorClass = (count) => {
    if (count === 0) return "level-0";
    if (count === 1) return "level-1";
    if (count <= 3) return "level-2";
    return "level-3";
  };

  const totalActivities = Object.values(heatmapData).reduce((a, b) => a + b, 0);

  return (
    <div className="gm-heatmap-card">
      <div className="gm-heatmap-header">
        <div className="gm-heatmap-title">
          <Calendar size={18} className="gm-icon-blue" />
          <h4>Learning Activity & Consistency</h4>
        </div>

        <div className="gm-streak-stats">
          <div className="gm-stat-pill">
            <Flame size={14} className="gm-icon-orange" />
            <span>Current: <strong>{currentStreak} days</strong></span>
          </div>
          <div className="gm-stat-pill">
            <span>Best: <strong>{longestStreak} days</strong></span>
          </div>
          <div className="gm-stat-pill">
            <span>Total: <strong>{totalActivities} events</strong></span>
          </div>
        </div>
      </div>

      <div className="gm-heatmap-grid-scroll">
        <div className="gm-heatmap-grid">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="gm-heatmap-col">
              {week.map((day) => (
                <div
                  key={day.date}
                  className={`gm-heatmap-cell ${getColorClass(day.count)}`}
                  title={`${day.count} activities on ${day.label}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="gm-heatmap-legend">
        <span className="gm-legend-text">Less</span>
        <div className="gm-heatmap-cell level-0" />
        <div className="gm-heatmap-cell level-1" />
        <div className="gm-heatmap-cell level-2" />
        <div className="gm-heatmap-cell level-3" />
        <span className="gm-legend-text">More activity</span>
      </div>
    </div>
  );
};

export default ActivityHeatmap;
