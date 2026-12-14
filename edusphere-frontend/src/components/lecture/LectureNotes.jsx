import React, { useState, useEffect } from "react";
import api from "../../api/api";
import {
  FileText,
  Play,
  Trash2,
  Plus,
  Save,
  Clock,
  Check,
} from "lucide-react";
import "./LectureInteractive.css";

const formatTime = (secs) => {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
};

const LectureNotes = ({ lectureId, getCurrentTime, onSeek }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newContent, setNewContent] = useState("");
  const [capturedTime, setCapturedTime] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadNotes = async () => {
    if (!lectureId) return;
    try {
      const res = await api.get(`/courses/lectures/${lectureId}/notes`);
      setNotes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to load notes", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [lectureId]);

  const handleStartNote = () => {
    const currentSecs = getCurrentTime ? getCurrentTime() : 0;
    setCapturedTime(currentSecs);
    setIsCapturing(true);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    setSaving(true);
    try {
      await api.post(`/courses/lectures/${lectureId}/notes`, {
        timestampSeconds: capturedTime,
        content: newContent.trim(),
      });
      setNewContent("");
      setIsCapturing(false);
      loadNotes();
    } catch (err) {
      alert("Failed to save note.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await api.delete(`/courses/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => (n.id || n.noteId) !== noteId));
    } catch (err) {
      alert("Failed to delete note.");
    }
  };

  return (
    <div className="ln-wrapper">
      <div className="ln-top-bar">
        <div>
          <h3>My Personal Lecture Notes</h3>
          <p>
            Create timestamped notes while watching. Click any timestamp to jump directly to that point in the lesson.
          </p>
        </div>
        {!isCapturing && (
          <button className="ln-btn-create" onClick={handleStartNote}>
            <Plus size={16} />
            <span>Take Note at Current Time</span>
          </button>
        )}
      </div>

      {/* NEW NOTE FORM */}
      {isCapturing && (
        <form className="ln-capture-card" onSubmit={handleSaveNote}>
          <div className="ln-capture-header">
            <span className="ln-timestamp-badge">
              <Clock size={14} />
              <span>Timestamp: {formatTime(capturedTime)}</span>
            </span>
            <button
              type="button"
              className="ln-btn-cancel"
              onClick={() => setIsCapturing(false)}
            >
              Cancel
            </button>
          </div>

          <textarea
            className="ln-textarea"
            placeholder="Type your study note or concept breakdown here..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={3}
            autoFocus
            required
          />

          <div className="ln-form-footer">
            <span className="ln-hint">
              Press Save to bookmark this timestamp in your personal notebook.
            </span>
            <button type="submit" className="ln-btn-save" disabled={saving}>
              <Save size={15} />
              <span>{saving ? "Saving..." : "Save Note"}</span>
            </button>
          </div>
        </form>
      )}

      {/* NOTES LIST */}
      {loading ? (
        <div className="ln-loading">Loading your notes...</div>
      ) : notes.length === 0 ? (
        <div className="ln-empty-state">
          <FileText size={36} className="ln-empty-icon" />
          <h4>No notes saved yet</h4>
          <p>
            Click "Take Note at Current Time" while playing a video to bookmark key insights.
          </p>
        </div>
      ) : (
        <div className="ln-list">
          {notes.map((note) => {
            const nId = note.id || note.noteId;
            const secs = note.timestamp_seconds || note.timestampSeconds || 0;

            return (
              <div key={nId} className="ln-note-card">
                <button
                  className="ln-timestamp-jump"
                  onClick={() => onSeek && onSeek(secs)}
                  title={`Jump video to ${formatTime(secs)}`}
                >
                  <Play size={13} fill="currentColor" />
                  <span>{formatTime(secs)}</span>
                </button>

                <div className="ln-note-body">
                  <p className="ln-note-text">{note.content}</p>
                </div>

                <button
                  className="ln-btn-delete"
                  onClick={() => handleDeleteNote(nId)}
                  title="Delete note"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LectureNotes;
