import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getCourseDetails } from "../api/courseApi";
import { getEnrollmentStatus, enrollCourse, unenrollCourse } from "../api/studentEnrollmentApi";
import { quizApi } from "../api/quizApi";
import { downloadCertificate } from "../api/certificateApi";
import { downloadBlob } from "../utils/downloadFile";
import reviewApi from "../api/reviewApi";
import { toggleWishlist, checkWishlistStatus } from "../api/wishlistApi";
import { getCourseImage, handleCourseImageError } from "../utils/courseImage";
import {
  Heart,
  Star,
  PlayCircle,
  Lock,
  CheckCircle2,
  Award,
  Clock,
  BookOpen,
  ShieldCheck,
  Smartphone,
  Share2,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  UserCheck,
  UserMinus,
} from "lucide-react";
import "./CourseDetails.css";

const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resumeLectureId, setResumeLectureId] = useState(null);
  const [completedLectureIds, setCompletedLectureIds] = useState([]);
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [userRating, setUserRating] = useState(10);
  const [userComment, setUserComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [userHasReviewed, setUserHasReviewed] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [unenrollLoading, setUnenrollLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("curriculum"); // 'curriculum' | 'reviews' | 'about'

  const load = async () => {
    try {
      /* ===== COURSE ===== */
      const courseRes = await getCourseDetails(courseId);
      const lectures = [...(courseRes.data.lectures || [])].sort(
        (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      );
      setCourse({ ...courseRes.data, lectures });

      /* ===== ENROLLMENT ===== */
      try {
        const statusRes = await getEnrollmentStatus(courseId);
        if (statusRes.data.enrolled) {
          setEnrolled(true);
          setProgress(statusRes.data.progress || 0);
          setResumeLectureId(statusRes.data.resumeLectureId || null);
          setCompletedLectureIds(statusRes.data.completedLectureIds || []);

          /* ===== QUIZ RESULT ===== */
          try {
            const quizRes = await quizApi.getUserResult(courseId);
            setQuizResult(quizRes.data);
          } catch {
            setQuizResult(null);
          }
        } else {
          setEnrolled(false);
        }
      } catch {
        setEnrolled(false);
      }

      /* ===== REVIEWS ===== */
      try {
        const reviewsRes = await reviewApi.getCourseReviews(courseId);
        setReviews(reviewsRes.data || []);
      } catch (err) {
        console.error("Failed to load reviews", err);
      }

      /* ===== WISHLIST STATUS ===== */
      try {
        const wishRes = await checkWishlistStatus(courseId);
        setInWishlist(wishRes.data.inWishlist);
      } catch {
        setInWishlist(false);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [courseId]);

  if (loading) {
    return (
      <div className="cd-loading-container">
        <div className="cd-spinner"></div>
        <p>Loading course details...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="cd-not-found-container">
        <h2>Course not found</h2>
        <p>The course you are looking for does not exist or may have been unlisted.</p>
        <Link to="/browse" className="cd-btn-primary">
          Browse Courses
        </Link>
      </div>
    );
  }

  const lectures = course.lectures || [];

  /* ================= CURRENT & TARGET ================= */
  const completedIds = (completedLectureIds || []).map(Number);

  const targetLecture = resumeLectureId
    ? (lectures.find((l) => String(l.id) === String(resumeLectureId)) || lectures[0])
    : (lectures.find((l) => !completedIds.includes(Number(l.id))) || lectures[0]);

  /* ================= CTA ================= */
  const handlePrimaryAction = async () => {
    if (!enrolled) {
      try {
        const isFree = Number(course?.price || 0) === 0;
        await enrollCourse(courseId);

        if (isFree) {
          setEnrolled(true);
          const statusRes = await getEnrollmentStatus(courseId);
          if (statusRes.data?.resumeLectureId) {
            navigate(`/course/${courseId}/lecture/${statusRes.data.resumeLectureId}`);
          } else if (lectures.length > 0) {
            navigate(`/course/${courseId}/lecture/${lectures[0].id}`);
          } else {
            window.location.reload();
          }
          return;
        }

        navigate(`/course/${courseId}/payment`);
      } catch (err) {
        console.error("Enrollment failed", err);
        alert("Enrollment failed. Please try again.");
      }
      return;
    }
    if (targetLecture) {
      navigate(`/course/${courseId}/lecture/${targetLecture.id}`);
    } else if (lectures.length > 0) {
      navigate(`/course/${courseId}/lecture/${lectures[0].id}`);
    }
  };

  const handleDownloadCertificate = async () => {
    try {
      const res = await downloadCertificate(courseId);
      downloadBlob(res.data, `Certificate-${course?.title || "Course"}.pdf`);
    } catch (err) {
      console.error("Certificate download failed", err);
      alert("Failed to download certificate. Make sure you completed the course lectures or passed the assessment.");
    }
  };

  const handleUnenroll = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to unenroll from "${course?.title || "this course"}"? Your progress will be reset.`
    );
    if (!confirmed) return;

    try {
      setUnenrollLoading(true);
      await unenrollCourse(courseId);
      setEnrolled(false);
      setProgress(0);
      setResumeLectureId(null);
      setCompletedLectureIds([]);
    } catch (err) {
      console.error("Unenroll failed", err);
      alert(err.response?.data?.error || "Failed to unenroll from course.");
    } finally {
      setUnenrollLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userRating || !userComment) return alert("Please provide both rating and comment");

    setIsSubmittingReview(true);
    try {
      await reviewApi.addReview({
        courseId: parseInt(courseId),
        rating: userRating,
        comment: userComment,
      });
      alert("Review submitted successfully!");
      setUserComment("");
      setUserHasReviewed(true);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleWishlistToggle = async () => {
    setWishlistLoading(true);
    try {
      await toggleWishlist(courseId);
      setInWishlist(!inWishlist);
    } catch (err) {
      console.error("Wishlist toggle failed", err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const isFree = Number(course?.price || 0) === 0;
  const ratingValue = Number(course.averageRating ?? course.rating ?? 5.0).toFixed(1);
  const totalRatings = course.totalRatings || reviews.length || 0;

  return (
    <div className="cd-page">
      {/* BREADCRUMB & HERO */}
      <div className="cd-hero-banner">
        <div className="cd-hero-container">
          <nav className="cd-breadcrumb">
            <Link to="/browse">
              <ArrowLeft size={14} /> Back to Courses
            </Link>
            <ChevronRight size={12} className="cd-crumb-sep" />
            <span className="cd-crumb-cat">{course.category || "General"}</span>
          </nav>

          <div className="cd-hero-title-group">
            <div className="cd-tag-badge">
              <Sparkles size={14} />
              <span>{course.category || "Professional Track"}</span>
            </div>
            <h1>{course.title}</h1>
            <p className="cd-hero-desc">{course.description}</p>

            <div className="cd-hero-meta-row">
              <div className="cd-rating-chip">
                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                <span className="cd-rating-val">{ratingValue}</span>
                <span className="cd-rating-count">({totalRatings} ratings)</span>
              </div>

              <div className="cd-meta-item">
                <UserCheck size={16} />
                <span>Instructor: <strong>{course.teacherName || course.instructor || "Lead Engineer"}</strong></span>
              </div>

              <div className="cd-meta-item">
                <BookOpen size={16} />
                <span>{lectures.length} lessons</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN TWO-COLUMN BODY */}
      <div className="cd-body-container">
        {/* LEFT COLUMN: TABS & CONTENT */}
        <div className="cd-main-column">
          {/* ENROLLED PROGRESS BANNER */}
          {enrolled && (
            <div className="cd-progress-card">
              <div className="cd-progress-header">
                <div className="cd-progress-title">
                  <CheckCircle2 size={18} className="cd-prog-icon" />
                  <span>Your Learning Journey</span>
                </div>
                <span className="cd-progress-percentage">{progress}% Completed</span>
              </div>
              <div className="cd-progress-track">
                <div className="cd-progress-bar-fill" style={{ width: `${progress}%` }}></div>
              </div>
              {progress === 100 && (
                <div className="cd-completed-status-bar">
                  <Award size={18} />
                  <span>
                    Course finished! {quizResult?.passed ? "Certificate ready for download." : "Take the final assessment below."}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* WHAT YOU WILL LEARN HIGHLIGHTS */}
          <div className="cd-learn-card">
            <h3>What you will master in this course</h3>
            <div className="cd-learn-grid">
              <div className="cd-learn-item">
                <CheckCircle2 size={18} className="cd-check-icon" />
                <span>Production architecture and real-world system design patterns</span>
              </div>
              <div className="cd-learn-item">
                <CheckCircle2 size={18} className="cd-check-icon" />
                <span>Clean, maintainable code implementation with industry standards</span>
              </div>
              <div className="cd-learn-item">
                <CheckCircle2 size={18} className="cd-check-icon" />
                <span>End-to-end testing, error handling, and robust security practices</span>
              </div>
              <div className="cd-learn-item">
                <CheckCircle2 size={18} className="cd-check-icon" />
                <span>Portfolio-ready project and verified proof-of-work certificate</span>
              </div>
            </div>
          </div>

          {/* CONTENT TABS */}
          <div className="cd-tabs-nav">
            <button
              className={`cd-tab-btn ${activeTab === "curriculum" ? "active" : ""}`}
              onClick={() => setActiveTab("curriculum")}
            >
              Curriculum ({lectures.length})
            </button>
            <button
              className={`cd-tab-btn ${activeTab === "reviews" ? "active" : ""}`}
              onClick={() => setActiveTab("reviews")}
            >
              Reviews ({reviews.length})
            </button>
            <button
              className={`cd-tab-btn ${activeTab === "about" ? "active" : ""}`}
              onClick={() => setActiveTab("about")}
            >
              Instructor & Overview
            </button>
          </div>

          {/* TAB 1: CURRICULUM */}
          {activeTab === "curriculum" && (
            <div className="cd-tab-content">
              <div className="cd-curriculum-header">
                <div>
                  <h4>Course Syllabus</h4>
                  <p>{lectures.length} lessons &bull; Self-paced structured curriculum</p>
                </div>
              </div>

              {lectures.length === 0 ? (
                <div className="cd-empty-lectures">
                  <BookOpen size={36} />
                  <p>Lectures are currently being scheduled for this course. Check back soon!</p>
                </div>
              ) : (
                <div className="cd-lectures-stack">
                  {lectures.map((lecture, index) => {
                    const isDone = enrolled && (completedIds.includes(Number(lecture.id)) || progress === 100);
                    const isNext = enrolled && !isDone && (String(lecture.id) === String(resumeLectureId) || (!resumeLectureId && completedIds.length === 0 && index === 0));
                    const prevLec = index > 0 ? lectures[index - 1] : null;
                    const isPrevDone = index === 0 || (prevLec && completedIds.includes(Number(prevLec.id)));
                    const locked = !enrolled || (!isDone && !isNext && !isPrevDone);

                    return (
                      <div
                        key={lecture.id}
                        className={`cd-lecture-row ${locked ? "is-locked" : "is-unlocked"} ${
                          isDone ? "is-completed" : ""
                        } ${isNext ? "is-next" : ""}`}
                        onClick={() =>
                          !locked && navigate(`/course/${courseId}/lecture/${lecture.id}`)
                        }
                      >
                        <div className="cd-lecture-left">
                          <span className="cd-lecture-num">{String(index + 1).padStart(2, "0")}</span>
                          <div className="cd-lecture-status-icon">
                            {isDone ? (
                              <CheckCircle2 size={18} className="cd-icon-done" />
                            ) : locked ? (
                              <Lock size={16} className="cd-icon-locked" />
                            ) : (
                              <PlayCircle size={18} className="cd-icon-play" />
                            )}
                          </div>
                          <span className="cd-lecture-title">{lecture.title}</span>
                        </div>

                        <div className="cd-lecture-right">
                          {isNext && <span className="cd-badge-next">Next Up</span>}
                          {isDone && <span className="cd-badge-completed">Completed</span>}
                          {locked && <span className="cd-badge-locked">Locked</span>}
                          {!locked && (
                            <span className="cd-lecture-duration">
                              <PlayCircle size={14} /> Video
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: REVIEWS */}
          {activeTab === "reviews" && (
            <div className="cd-tab-content">
              {/* SUBMISSION FORM IF ELIGIBLE */}
              {enrolled && progress === 100 && quizResult?.passed && !userHasReviewed && (
                <div className="cd-review-submission-box">
                  <h4>Rate Your Learning Experience</h4>
                  <p>Your feedback helps prospective students choose the right tracks.</p>

                  <form onSubmit={handleReviewSubmit} className="cd-review-form">
                    <div className="cd-rating-picker">
                      <label>Your Rating (1 to 10):</label>
                      <div className="cd-rating-digits">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <button
                            key={num}
                            type="button"
                            className={`cd-star-btn ${userRating === num ? "selected" : ""}`}
                            onClick={() => setUserRating(num)}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      className="cd-review-textarea"
                      placeholder="Write an honest summary of what you learned and how the instructor supported you..."
                      value={userComment}
                      onChange={(e) => setUserComment(e.target.value)}
                      required
                    />

                    <button
                      type="submit"
                      className="cd-btn-primary"
                      disabled={isSubmittingReview}
                    >
                      {isSubmittingReview ? "Submitting Review..." : "Publish Review"}
                    </button>
                  </form>
                </div>
              )}

              {/* REVIEWS LIST */}
              <div className="cd-reviews-list-container">
                <div className="cd-reviews-summary-bar">
                  <div className="cd-big-rating">
                    <span className="cd-big-num">{ratingValue}</span>
                    <div className="cd-stars-gold">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={18} fill="#f59e0b" color="#f59e0b" />
                      ))}
                    </div>
                    <span className="cd-total-rev-count">{totalRatings} Student Ratings</span>
                  </div>
                </div>

                {reviews.length === 0 ? (
                  <div className="cd-no-reviews-box">
                    <Star size={32} className="cd-empty-star" />
                    <h5>No reviews posted yet</h5>
                    <p>Complete this course and pass the quiz to be the first to review!</p>
                  </div>
                ) : (
                  <div className="cd-reviews-grid">
                    {reviews.map((rev, idx) => (
                      <div key={idx} className="cd-review-card">
                        <div className="cd-rev-card-header">
                          <div className="cd-rev-user">
                            <div className="cd-avatar-monogram">
                              {(rev.studentName || "S").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="cd-rev-username">{rev.studentName || "Verified Student"}</div>
                              <div className="cd-rev-date">
                                {new Date(rev.createdAt).toLocaleDateString(undefined, {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </div>
                            </div>
                          </div>
                          <div className="cd-rev-score">
                            <Star size={14} fill="#f59e0b" color="#f59e0b" />
                            <span>{rev.rating}/10</span>
                          </div>
                        </div>
                        <p className="cd-rev-text">"{rev.comment}"</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ABOUT & INSTRUCTOR */}
          {activeTab === "about" && (
            <div className="cd-tab-content cd-about-tab">
              <div className="cd-about-section">
                <h4>Detailed Course Syllabus & Overview</h4>
                <p className="cd-long-desc">{course.description}</p>
              </div>

              <div className="cd-instructor-box">
                <div className="cd-inst-avatar">
                  {(course.teacherName || course.instructor || "T").charAt(0).toUpperCase()}
                </div>
                <div className="cd-inst-info">
                  <h5>{course.teacherName || course.instructor || "Course Instructor"}</h5>
                  <span className="cd-inst-title">Senior Software Architect & Mentor</span>
                  <p>
                    Industry professional with proven experience designing large-scale distributed architectures.
                    Focused on hands-on practical skills and production-level system design.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: STICKY ENROLLMENT CARD */}
        <aside className="cd-sidebar-column">
          <div className="cd-pricing-card">
            {/* THUMBNAIL PREVIEW */}
            <div className="cd-thumbnail-wrapper">
              <img
                src={getCourseImage(course)}
                alt={course.title}
                onError={(e) => handleCourseImageError(e, course.category)}
              />
              <div className="cd-thumb-overlay">
                <div className="cd-play-badge">
                  <PlayCircle size={28} />
                  <span>Preview Course</span>
                </div>
              </div>
            </div>

            {/* PRICING DETAILS */}
            <div className="cd-pricing-details">
              <div className="cd-price-row">
                <div className="cd-current-price">
                  {isFree ? "Free" : `$${course.price}`}
                </div>
                {!isFree && (
                  <div className="cd-strikethrough-price">
                    ${(Number(course.price) * 1.6).toFixed(0)}
                  </div>
                )}
                {isFree ? (
                  <span className="cd-discount-pill">100% Free</span>
                ) : (
                  <span className="cd-discount-pill">Limited Time</span>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="cd-action-group">
                <button className="cd-btn-enroll" onClick={handlePrimaryAction}>
                  {!enrolled
                    ? isFree
                      ? "⚡ Enroll For Free"
                      : `Enroll Now &bull; $${course.price}`
                    : !resumeLectureId
                    ? "▶ Start Learning"
                    : progress === 100
                    ? "✔ Review Content"
                    : "▶ Continue Course"}
                </button>

                {!enrolled && (
                  <button
                    className={`cd-btn-wishlist ${inWishlist ? "active" : ""}`}
                    onClick={handleWishlistToggle}
                    disabled={wishlistLoading}
                    title={inWishlist ? "Saved in Wishlist" : "Save to Wishlist"}
                  >
                    <Heart size={20} fill={inWishlist ? "currentColor" : "none"} />
                  </button>
                )}
              </div>

              {enrolled && (
                <button
                  type="button"
                  className="cd-btn-unenroll"
                  onClick={handleUnenroll}
                  disabled={unenrollLoading}
                  title="Unenroll from this course"
                >
                  <UserMinus size={15} />
                  <span>{unenrollLoading ? "Unenrolling..." : "Unenroll From Course"}</span>
                </button>
              )}

              {/* ENROLLED SPECIAL ACTIONS (QUIZ & CERTIFICATE) */}
              {enrolled && (progress === 100 || quizResult?.passed) && (
                <div className="cd-certified-actions">
                  {!quizResult || !quizResult.passed ? (
                    <button
                      className="cd-btn-quiz"
                      onClick={() => navigate(`/course/${courseId}/quiz`)}
                    >
                      <Award size={18} />
                      <span>{quizResult ? "Retake Assessment" : "Take Final Quiz"}</span>
                    </button>
                  ) : (
                    <button
                      className="cd-btn-cert"
                      onClick={handleDownloadCertificate}
                    >
                      <Award size={18} />
                      <span>Download Certificate</span>
                    </button>
                  )}

                  {quizResult && (
                    <div className={`cd-quiz-score-pill ${quizResult.passed ? "passed" : "failed"}`}>
                      Score: {Math.round(quizResult.score)}% ({quizResult.passed ? "PASSED 🎉" : "REVISE & RETRY"})
                    </div>
                  )}
                </div>
              )}

              {/* VALUE PROPOSITION CHECKLIST */}
              <div className="cd-guarantees-list">
                <div className="cd-guarantee-item">
                  <Clock size={16} />
                  <span>Full lifetime access to materials</span>
                </div>
                <div className="cd-guarantee-item">
                  <Smartphone size={16} />
                  <span>Available on mobile, desktop, and tablet</span>
                </div>
                <div className="cd-guarantee-item">
                  <Award size={16} />
                  <span>Accredited certificate on completion</span>
                </div>
                <div className="cd-guarantee-item">
                  <ShieldCheck size={16} />
                  <span>30-Day Money-Back Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetails;
