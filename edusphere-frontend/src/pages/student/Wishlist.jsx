import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getMyWishlist, toggleWishlist } from "../../api/wishlistApi";
import { Heart, Trash2, ArrowRight, BookOpen, Sparkles, UserCheck } from "lucide-react";
import "./Wishlist.css";

const Wishlist = () => {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    try {
      const res = await getMyWishlist();
      setWishlist(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      console.error("Failed to load wishlist", err);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (courseId) => {
    try {
      await toggleWishlist(courseId);
      setWishlist(wishlist.filter((item) => item.courseId !== courseId));
    } catch (err) {
      console.error("Failed to remove from wishlist", err);
    }
  };

  if (loading) {
    return (
      <div className="wl-page">
        <div className="wl-loading-box">
          <div className="wl-spinner"></div>
          <p>Loading your saved courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="wl-page">
      <div className="wl-container">
        {/* HEADER */}
        <div className="wl-header">
          <div className="wl-header-badge">
            <Heart size={14} fill="#e11d48" color="#e11d48" />
            <span>Saved Courses</span>
          </div>
          <h1>My Learning Wishlist</h1>
          <p>
            Track courses you plan to study. When you're ready, enroll to immediately unlock lectures and quizzes.
          </p>
        </div>

        {wishlist.length === 0 ? (
          <div className="wl-empty-card">
            <div className="wl-empty-icon-ring">
              <Heart size={44} className="wl-heart-empty" />
            </div>
            <h2>Your wishlist is empty</h2>
            <p>
              Explore our comprehensive course catalog and click the heart icon on any course to bookmark it here for quick access.
            </p>
            <Link to="/browse" className="wl-btn-browse">
              <span>Browse Catalog</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="wl-grid">
            {wishlist.map((item) => {
              const isFree = Number(item.price || 0) === 0;

              return (
                <div key={item.wishlistId || item.id} className="wl-card">
                  <div className="wl-card-top">
                    <span className="wl-cat-badge">{item.category || "General"}</span>
                    <button
                      className="wl-btn-trash"
                      onClick={() => handleRemove(item.courseId)}
                      title="Remove from Wishlist"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <h3 className="wl-card-title">{item.title}</h3>

                  <div className="wl-card-instructor">
                    <UserCheck size={14} />
                    <span>by {item.teacherName || item.instructor || "Lead Mentor"}</span>
                  </div>

                  <div className="wl-card-bottom">
                    <div className="wl-price-tag">
                      {isFree ? (
                        <span className="wl-free-pill">Free</span>
                      ) : (
                        <span className="wl-paid-amount">${item.price}</span>
                      )}
                    </div>

                    <button
                      className="wl-btn-view"
                      onClick={() => navigate(`/course/${item.courseId}`)}
                    >
                      <span>View Course</span>
                      <ArrowRight size={14} />
                    </button>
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

export default Wishlist;
