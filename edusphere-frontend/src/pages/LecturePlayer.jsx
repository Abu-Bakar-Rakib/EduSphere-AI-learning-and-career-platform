import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { completeLecture } from "../api/courseProgressApi";
import { getEnrollmentStatus } from "../api/studentEnrollmentApi";
import quizApi from "../api/quizApi";
import api from "../api/api";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  CheckCircle2,
  Lock,
  List,
  Award,
  BookOpen,
  Clock,
  AlertCircle,
  ShieldCheck,
  MessageSquare,
  FileText,
  Sparkles,
} from "lucide-react";
import LectureQA from "../components/lecture/LectureQA";
import LectureNotes from "../components/lecture/LectureNotes";
import LectureCopilot from "../components/lecture/LectureCopilot";

import "./LecturePlayer.css";

/* ======================
   SAFE YOUTUBE ID PARSER
====================== */
const extractYoutubeId = (url) => {
  if (!url) return null;
  const trimmed = String(url).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = trimmed.match(regExp);
  if (match && match[2] && match[2].length === 11) return match[2];
  if (trimmed.includes("v=")) return trimmed.split("v=")[1].split("&")[0];
  if (trimmed.includes("youtu.be/")) return trimmed.split("youtu.be/")[1].split("?")[0];
  return null;
};

const LecturePlayer = () => {
  const { courseId, lectureId } = useParams();
  const navigate = useNavigate();

  const playerRef = useRef(null);
  const completedOnce = useRef(false);
  const maxWatchedTimeRef = useRef(0);
  const progressIntervalRef = useRef(null);
  const skipTimeoutRef = useRef(null);

  const [course, setCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [currentLecture, setCurrentLecture] = useState(null);
  const [videoId, setVideoId] = useState(null);
  const [videoEnded, setVideoEnded] = useState(false);
  const [watchProgress, setWatchProgress] = useState(0);
  const [isVideoCompleted, setIsVideoCompleted] = useState(false);
  const [showSkipNotice, setShowSkipNotice] = useState(false);
  const [nextLectureId, setNextLectureId] = useState(null);
  const [prevLectureId, setPrevLectureId] = useState(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [hasQuiz, setHasQuiz] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const getCurrentVideoTime = () => {
    try {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === "function") {
        return Math.floor(playerRef.current.getCurrentTime());
      }
    } catch (e) {}
    return 0;
  };

  const handleSeekVideo = (seconds) => {
    try {
      if (playerRef.current && typeof playerRef.current.seekTo === "function") {
        playerRef.current.seekTo(seconds, true);
      }
    } catch (e) {}
  };

  /* ======================
     LOAD COURSE & LECTURE
  ====================== */
  useEffect(() => {
    const loadLecture = async () => {
      try {
        const res = await api.get(`/courses/${courseId}`);
        setCourse(res.data);

        let status;
        try {
          const statusRes = await getEnrollmentStatus(courseId);
          status = statusRes.data;
          setEnrollmentStatus(status);
        } catch {
          navigate(`/course/${courseId}`);
          return;
        }

        const sortedLectures = [...(res.data.lectures || [])].sort(
          (a, b) =>
            (a.orderIndex ?? a.lecture_order ?? 0) -
            (b.orderIndex ?? b.lecture_order ?? 0)
        );
        setLectures(sortedLectures);

        const index = sortedLectures.findIndex(
          (l) => String(l.id) === String(lectureId)
        );

        if (index === -1) {
          if (sortedLectures.length > 0) {
            navigate(`/course/${courseId}/lecture/${sortedLectures[0].id}`);
          }
          return;
        }

        const lecture = sortedLectures[index];
        setCurrentLecture(lecture);

        /* ===== SEQUENCE PROTECTION ===== */
        const completedIds = (status.completedLectureIds || []).map(Number);
        const currentIndex = status.resumeLectureId
          ? sortedLectures.findIndex((l) => String(l.id) === String(status.resumeLectureId))
          : -1;

        // Verify that previous lecture was completed before accessing later lectures
        if (index > 0) {
          const prevLec = sortedLectures[index - 1];
          const isCurrentDone = completedIds.includes(Number(lecture.id));
          const isPrevDone = completedIds.includes(Number(prevLec.id));
          
          if (!isCurrentDone && !isPrevDone && index > 1 && completedIds.length === 0) {
            alert("This lecture is locked. Please complete previous lectures first.");
            navigate(`/course/${courseId}`);
            return;
          }
        }

        // Determine if current lecture is already completed
        const isCurrentAlreadyDone =
          completedIds.includes(Number(lecture.id)) ||
          (currentIndex !== -1 && index < currentIndex);

        // Reset & initialize state on lecture switch
        completedOnce.current = isCurrentAlreadyDone;
        setVideoEnded(isCurrentAlreadyDone);
        setIsVideoCompleted(isCurrentAlreadyDone);
        setWatchProgress(isCurrentAlreadyDone ? 100 : 0);
        maxWatchedTimeRef.current = isCurrentAlreadyDone ? 999999 : 0;
        setShowSkipNotice(false);

        setVideoId(extractYoutubeId(lecture.videoUrl || lecture.video_url));
        setNextLectureId(sortedLectures[index + 1]?.id || null);
        setPrevLectureId(sortedLectures[index - 1]?.id || null);

        // Check if quiz exists for this course
        try {
          const qRes = await quizApi.getQuizByCourseId(courseId);
          if (qRes.data && qRes.data.questions && qRes.data.questions.length > 0) {
            setHasQuiz(true);
          } else {
            setHasQuiz(false);
          }
        } catch {
          setHasQuiz(false);
        }
      } catch (err) {
        console.error("Failed to load lecture player", err);
      }
    };

    loadLecture();
  }, [courseId, lectureId]);

  /* ======================
     YOUTUBE PLAYER & WATCH PROGRESS
  ====================== */
  useEffect(() => {
    if (!videoId) return;

    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }

    if (playerRef.current) {
      playerRef.current.destroy();
      playerRef.current = null;
    }

    const startProgressTracking = () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

      progressIntervalRef.current = setInterval(() => {
        if (!playerRef.current || typeof playerRef.current.getCurrentTime !== "function") {
          return;
        }

        try {
          const currentTime = playerRef.current.getCurrentTime() || 0;
          const duration = playerRef.current.getDuration() || 0;

          if (duration > 0) {
            const completedIds = (enrollmentStatus?.completedLectureIds || []).map(Number);
            const isAlreadyDone = completedIds.includes(Number(lectureId));

            // Anti-skip check: if user jumps > 5s ahead of max watched time
            if (!isAlreadyDone && !isVideoCompleted && currentTime > maxWatchedTimeRef.current + 5) {
              playerRef.current.seekTo(maxWatchedTimeRef.current, true);
              setShowSkipNotice(true);
              if (skipTimeoutRef.current) clearTimeout(skipTimeoutRef.current);
              skipTimeoutRef.current = setTimeout(() => setShowSkipNotice(false), 3200);
              return;
            }

            if (currentTime > maxWatchedTimeRef.current) {
              maxWatchedTimeRef.current = currentTime;
            }

            const pct = Math.min(100, Math.floor((currentTime / duration) * 100));
            setWatchProgress((prev) => Math.max(prev, pct));

            // Unlocks at 90% completion
            if (pct >= 90) {
              setIsVideoCompleted(true);
            }
          }
        } catch (e) {
          // Player instance transitioning
        }
      }, 500);
    };

    const stopProgressTracking = () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    };

    const createPlayer = () => {
      playerRef.current = new window.YT.Player("yt-player", {
        width: "100%",
        height: "100%",
        videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          controls: 1,
          autoplay: 1,
        },
        events: {
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) {
              startProgressTracking();
            } else {
              stopProgressTracking();
            }

            if (e.data === window.YT.PlayerState.ENDED) {
              stopProgressTracking();
              completedOnce.current = true;
              setVideoEnded(true);
              setIsVideoCompleted(true);
              setWatchProgress(100);
            }
          },
        },
      });
    };

    if (!window.YT || !window.YT.Player) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      window.onYouTubeIframeAPIReady = createPlayer;
      document.body.appendChild(tag);
    } else {
      createPlayer();
    }

    return () => {
      stopProgressTracking();
      if (skipTimeoutRef.current) clearTimeout(skipTimeoutRef.current);
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [videoId, lectureId]);

  const currentIndex = lectures.findIndex((l) => String(l.id) === String(lectureId));
  const resumeIndex = enrollmentStatus?.resumeLectureId
    ? lectures.findIndex((l) => String(l.id) === String(enrollmentStatus.resumeLectureId))
    : -1;

  const completedIds = (enrollmentStatus?.completedLectureIds || []).map(Number);
  const isAlreadyCompleted = completedIds.includes(Number(lectureId)) ||
    (resumeIndex !== -1 && currentIndex < resumeIndex);

  const canProceed = isAlreadyCompleted || isVideoCompleted || videoEnded || !videoId;

  /* ======================
     COMPLETE & NAVIGATE
  ====================== */
  const handleCompleteAndNext = async () => {
    if (!canProceed) return;
    setCompleting(true);
    try {
      // 1. Mark lecture complete on backend (safe and non-blocking)
      try {
        await completeLecture(lectureId);
      } catch (saveErr) {
        console.warn("Complete lecture non-fatal error:", saveErr);
      }

      // 2. Optimistically update enrollment status
      setEnrollmentStatus((prev) => {
        if (!prev) return prev;
        const prevIds = prev.completedLectureIds ? [...prev.completedLectureIds] : [];
        if (!prevIds.map(Number).includes(Number(lectureId))) {
          prevIds.push(Number(lectureId));
        }
        return {
          ...prev,
          completedLectureIds: prevIds,
        };
      });

      // 3. Seamlessly advance to next lecture or quiz
      if (nextLectureId) {
        navigate(`/course/${courseId}/lecture/${nextLectureId}`);
      } else {
        // Last lecture completed! Check if course has a quiz
        try {
          const qRes = await quizApi.getQuizByCourseId(courseId);
          if (qRes.data && qRes.data.questions && qRes.data.questions.length > 0) {
            navigate(`/course/${courseId}/quiz`);
            return;
          }
        } catch {
          // No quiz published for this course
        }
        navigate(`/course/${courseId}`);
      }
    } catch (err) {
      console.error("Navigation error in lecture player", err);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="lp-container">
      {/* TOP THEATER BAR */}
      <header className="lp-topbar">
        <div className="lp-topbar-left">
          <button
            className="lp-back-btn"
            onClick={() => navigate(`/course/${courseId}`)}
            aria-label="Back to Course"
          >
            <ArrowLeft size={18} />
            <span>Course Overview</span>
          </button>
          <div className="lp-course-info">
            <span className="lp-course-title">{course?.title || "Course"}</span>
            <span className="lp-sep">&bull;</span>
            <span className="lp-lecture-pill">
              Lesson {currentIndex + 1} of {lectures.length}
            </span>
          </div>
        </div>

        <div className="lp-topbar-right">
          <button
            className="lp-playlist-toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Hide Playlist" : "Show Playlist"}
          >
            <List size={18} />
            <span>{sidebarOpen ? "Hide Curriculum" : "Show Curriculum"}</span>
          </button>
        </div>
      </header>

      {/* MAIN CINEMA STAGE & SIDEBAR */}
      <div className={`lp-stage-layout ${sidebarOpen ? "with-sidebar" : "full-width"}`}>
        {/* LEFT: CINEMA SCREEN & CONTROLS */}
        <main className="lp-cinema-viewport">
          <div className="lp-player-ratio-box">
            {videoId ? (
              <div id="yt-player" className="lp-yt-iframe" />
            ) : (
              <div className="lp-no-video">
                <PlayCircle size={56} className="lp-loading-icon" />
                <p>Preparing video stream...</p>
              </div>
            )}
          </div>

          {/* REAL-TIME WATCH PROGRESS BAR & ANTI-SKIP NOTICE */}
          <div className="lp-watch-progress-card">
            <div className="lp-watch-progress-top">
              <div className="lp-watch-status">
                {canProceed ? (
                  <span className="lp-status-pill lp-status-done">
                    <CheckCircle2 size={15} />
                    <span>Lesson Completed & Unlocked</span>
                  </span>
                ) : (
                  <span className="lp-status-pill lp-status-watching">
                    <Clock size={15} />
                    <span>Watch Progress: <strong>{watchProgress}%</strong> (Unlocks at 90%)</span>
                  </span>
                )}
                {isAlreadyCompleted && (
                  <span className="lp-status-pill lp-status-prev-done">
                    <ShieldCheck size={14} />
                    <span>Verified Completed</span>
                  </span>
                )}
              </div>

              {showSkipNotice && (
                <div className="lp-skip-notice">
                  <AlertCircle size={14} />
                  <span>Fast-forwarding locked &bull; Please watch the video</span>
                </div>
              )}

              <div className="lp-watch-pct-value">
                {canProceed ? "100%" : `${watchProgress}%`}
              </div>
            </div>

            <div className="lp-watch-bar-track">
              <div
                className={`lp-watch-bar-fill ${canProceed ? "unlocked" : ""}`}
                style={{ width: `${canProceed ? 100 : watchProgress}%` }}
              />
              {!canProceed && (
                <div
                  className="lp-watch-threshold-flag"
                  style={{ left: "90%" }}
                  title="Unlock threshold (90%)"
                >
                  <span className="lp-threshold-label">90%</span>
                </div>
              )}
            </div>
          </div>

          {/* BELOW VIDEO CONTROLS & INFO */}
          <div className="lp-playback-toolbar">
            <div className="lp-current-lesson-header">
              <h2>{currentLecture?.title || "Loading Lecture..."}</h2>
              <div className="lp-lesson-meta">
                <span>Lecture {currentIndex + 1} of {lectures.length}</span>
                {canProceed && (
                  <span className="lp-badge-watched">
                    <CheckCircle2 size={14} /> Ready to Advance
                  </span>
                )}
                {!canProceed && (
                  <span className="lp-badge-locked-info">
                    <Lock size={13} /> Completion Locked Until 90% Watched
                  </span>
                )}
              </div>
            </div>

            <div className="lp-actions-strip">
              <button
                className="lp-nav-step-btn"
                disabled={!prevLectureId}
                onClick={() => prevLectureId && navigate(`/course/${courseId}/lecture/${prevLectureId}`)}
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <button
                className={`lp-btn-complete-next ${!canProceed ? "lp-btn-locked" : ""}`}
                disabled={!canProceed || completing}
                onClick={handleCompleteAndNext}
                title={
                  !canProceed
                    ? "Please watch at least 90% of the video to unlock completion"
                    : ""
                }
              >
                {completing ? (
                  "Saving..."
                ) : !canProceed ? (
                  <>
                    <Lock size={16} />
                    <span>Watch to Unlock ({watchProgress}%)</span>
                  </>
                ) : nextLectureId ? (
                  <>
                    <span>Next Lecture</span>
                    <ChevronRight size={16} />
                  </>
                ) : hasQuiz ? (
                  <>
                    <Award size={16} />
                    <span>Complete Course & Take Quiz</span>
                  </>
                ) : (
                  <>
                    <Award size={16} />
                    <span>Complete Course & Get Certificate</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* INTERACTIVE LEARNING TABS: Overview, Q&A, Notes */}
          <div className="lp-tabs-container">
            <div className="lp-tab-nav">
              <button
                className={`lp-tab-btn ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                <BookOpen size={16} />
                <span>Overview</span>
              </button>
              <button
                className={`lp-tab-btn ${activeTab === "qa" ? "active" : ""}`}
                onClick={() => setActiveTab("qa")}
              >
                <MessageSquare size={16} />
                <span>Q&A Discussion</span>
              </button>
              <button
                className={`lp-tab-btn ${activeTab === "notes" ? "active" : ""}`}
                onClick={() => setActiveTab("notes")}
              >
                <FileText size={16} />
                <span>My Notes</span>
              </button>
              <button
                className={`lp-tab-btn ${activeTab === "ai" ? "active" : ""}`}
                onClick={() => setActiveTab("ai")}
              >
                <Sparkles size={16} />
                <span>AI Co-Pilot</span>
              </button>
            </div>

            <div className="lp-tab-content">
              {activeTab === "overview" && (
                <div className="lp-overview-panel">
                  <h3>About this Lesson</h3>
                  <p className="lp-overview-desc">
                    {course?.description || "Master core concepts and practical workflows in this lesson."}
                  </p>
                  <div className="lp-overview-details">
                    <div className="lp-overview-item">
                      <span className="lp-detail-label">Course:</span>
                      <span className="lp-detail-val">{course?.title}</span>
                    </div>
                    <div className="lp-overview-item">
                      <span className="lp-detail-label">Instructor:</span>
                      <span className="lp-detail-val">{course?.teacherName || course?.teacher_name || "Course Mentor"}</span>
                    </div>
                    <div className="lp-overview-item">
                      <span className="lp-detail-label">Total Lessons:</span>
                      <span className="lp-detail-val">{lectures.length} video lectures</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "qa" && (
                <LectureQA
                  courseId={courseId}
                  lectureId={lectureId}
                  currentLecture={currentLecture}
                />
              )}

              {activeTab === "notes" && (
                <LectureNotes
                  lectureId={lectureId}
                  getCurrentTime={getCurrentVideoTime}
                  onSeek={handleSeekVideo}
                />
              )}

              {activeTab === "ai" && (
                <LectureCopilot
                  courseId={courseId}
                  lectureId={lectureId}
                  currentLecture={currentLecture}
                  getCurrentTime={getCurrentVideoTime}
                  onSeek={handleSeekVideo}
                />
              )}
            </div>
          </div>
        </main>

        {/* RIGHT: COLLAPSIBLE SYLLABUS PLAYLIST */}
        {sidebarOpen && (
          <aside className="lp-curriculum-drawer">
            <div className="lp-drawer-header">
              <div className="lp-drawer-title">
                <BookOpen size={18} />
                <span>Course Content</span>
              </div>
              <span className="lp-drawer-count">
                {lectures.length} lessons
              </span>
            </div>

            <div className="lp-drawer-list">
              {lectures.map((lec, idx) => {
                const isCurrent = String(lec.id) === String(lectureId);
                const isDone = Boolean(
                  completedIds.includes(Number(lec.id)) ||
                  (resumeIndex !== -1 && idx <= resumeIndex)
                );

                const prevLec = idx > 0 ? lectures[idx - 1] : null;
                const isPrevDone =
                  idx === 0 ||
                  (prevLec && completedIds.includes(Number(prevLec.id))) ||
                  (resumeIndex !== -1 && idx <= resumeIndex);
                const isLocked = !isDone && !isPrevDone && !isCurrent;

                return (
                  <div
                    key={lec.id}
                    className={`lp-drawer-item ${isCurrent ? "current" : ""} ${isDone ? "completed" : ""
                      } ${isLocked ? "locked" : ""}`}
                    onClick={() => {
                      if (!isLocked) {
                        navigate(`/course/${courseId}/lecture/${lec.id}`);
                      } else {
                        alert("Please complete the preceding lessons and watch their videos to unlock this lecture.");
                      }
                    }}
                  >
                    <div className="lp-item-left">
                      <span className="lp-item-index">{idx + 1}</span>
                      <div className="lp-item-icon">
                        {isCurrent ? (
                          <PlayCircle size={16} className="icon-playing" />
                        ) : isDone ? (
                          <CheckCircle2 size={16} className="icon-done" />
                        ) : isLocked ? (
                          <Lock size={14} className="icon-locked" />
                        ) : (
                          <PlayCircle size={16} className="icon-unlocked" />
                        )}
                      </div>
                      <div className="lp-item-text">
                        <span className="lp-item-title">{lec.title}</span>
                      </div>
                    </div>

                    <div className="lp-item-right">
                      {isCurrent && <span className="lp-badge-playing">Playing</span>}
                      {isDone && !isCurrent && <span className="lp-badge-done">Done</span>}
                      {isLocked && <span className="lp-badge-lock">Locked</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default LecturePlayer;
