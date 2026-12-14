import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Search,
  ChevronDown,
  LogOut,
  User,
  Settings,
  LayoutDashboard,
  Heart,
  Bell,
  Info,
  Sun,
  Moon,
  Sparkles,
  BookOpen,
  Award,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../hooks/useNotifications";
import { applyTheme } from "../theme";
import { updatePreferences } from "../api/settingsApi";
import StreakBadge from "./gamification/StreakBadge";
import "./Navbar.css";

const SCROLL_TRIGGER = 30;

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllAsRead } = useNotifications();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") !== "light"
  );

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const isHome = location.pathname === "/";

  /* ================= SYNC SEARCH QUERY WITH URL ================= */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const s = params.get("search");
    if (location.pathname === "/browse") {
      setSearchQuery(s || "");
    }
  }, [location.pathname, location.search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/browse?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/browse");
    }
    setIsMobileMenuOpen(false);
  };

  /* ================= SCROLL LISTENER ================= */
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_TRIGGER);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  /* ================= CLOSE ON NAVIGATION OR CLICK OUTSIDE ================= */
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
    setIsNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= THEME TOGGLE ================= */
  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    const theme = newDarkMode ? "dark" : "light";
    applyTheme(theme);

    if (user?.role === "STUDENT") {
      updatePreferences({ darkMode: newDarkMode }).catch(() => { });
    }
  };

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  /* ================= ROLE-AWARE ROUTES ================= */
  const getProfileRoute = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "TEACHER":
        return "/teacher/profile";
      case "ADMIN":
        return "/admin/profile";
      default:
        return "/profile";
    }
  };

  const getDashboardRoute = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "TEACHER":
        return "/teacher/dashboard";
      case "ADMIN":
        return "/admin/dashboard";
      default:
        return "/profile";
    }
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <nav className={`ed-navbar ${isScrolled ? "scrolled" : "top"} ${isHome && !isScrolled ? "hero-mode" : ""}`}>
      <div className="ed-nav-container">
        {/* BRANDING */}
        <Link to="/" className="ed-brand" aria-label="EduSphere Home">
          <div className="ed-brand-logo">
            <span className="ed-brand-monogram">E</span>
          </div>
          <span className="ed-brand-title">
            Edu<span className="ed-brand-accent">Sphere</span>
          </span>
        </Link>

        {/* SEARCH BAR (DESKTOP) */}
        <form className="ed-nav-search" onSubmit={handleSearchSubmit}>
          <button type="submit" className="ed-search-submit-btn" aria-label="Submit search">
            <Search size={16} className="ed-search-icon" />
          </button>
          <input
            type="text"
            placeholder="Search courses, mentors, skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="ed-search-clear"
              onClick={() => {
                setSearchQuery("");
                if (location.pathname === "/browse") {
                  navigate("/browse");
                }
              }}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </form>

        {/* NAVIGATION LINKS */}
        <div className="ed-nav-links">
          <NavLink
            to="/browse"
            className={({ isActive }) => `ed-nav-link ${isActive ? "active" : ""}`}
          >
            <BookOpen size={15} />
            <span>Courses</span>
          </NavLink>
          <NavLink
            to="/paths"
            className={({ isActive }) => `ed-nav-link ${isActive ? "active" : ""}`}
          >
            <Sparkles size={15} />
            <span>Paths</span>
          </NavLink>
          <NavLink
            to="/mentors"
            className={({ isActive }) => `ed-nav-link ${isActive ? "active" : ""}`}
          >
            <span>Mentors</span>
          </NavLink>
        </div>

        {/* RIGHT CONTROLS */}
        <div className="ed-nav-actions">
          {/* THEME TOGGLE */}
          <button
            className="ed-theme-btn"
            onClick={toggleTheme}
            aria-label="Toggle Color Theme"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun size={18} className="theme-icon sun" /> : <Moon size={18} className="theme-icon moon" />}
          </button>

          {user ? (
            <>
              {/* LEARNING STREAK */}
              <StreakBadge />

              {/* NOTIFICATIONS */}
              <div className="ed-popover-anchor" ref={notifRef}>
                <button
                  className={`ed-icon-btn ${unreadCount > 0 ? "has-unread" : ""}`}
                  onClick={() => {
                    setIsNotifOpen((v) => !v);
                    setIsProfileOpen(false);
                  }}
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && <span className="ed-notif-pill">{unreadCount}</span>}
                </button>

                {isNotifOpen && (
                  <div className="ed-popover ed-notif-popover">
                    <div className="ed-popover-header">
                      <h4>Notifications</h4>
                      {unreadCount > 0 && (
                        <button className="ed-btn-text-sm" onClick={markAllAsRead}>
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="ed-notif-list">
                      {notifications.length === 0 ? (
                        <div className="ed-empty-state">No new notifications</div>
                      ) : (
                        notifications.map((n, i) => (
                          <div key={i} className={`ed-notif-row ${!n.isRead ? "unread" : ""}`}>
                            <div className="ed-notif-icon">
                              <Info size={15} />
                            </div>
                            <div className="ed-notif-text">
                              <p>{n.message}</p>
                              <span className="ed-notif-meta">Recent</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* USER PROFILE AVATAR / DROPDOWN */}
              <div className="ed-popover-anchor" ref={profileRef}>
                <button
                  className="ed-user-btn"
                  onClick={() => {
                    setIsProfileOpen((v) => !v);
                    setIsNotifOpen(false);
                  }}
                  aria-label="User Menu"
                >
                  <div className="ed-avatar-bubble">{userInitial}</div>
                  <span className="ed-user-name">{user.name}</span>
                  <ChevronDown size={14} className={`ed-chevron ${isProfileOpen ? "open" : ""}`} />
                </button>

                {isProfileOpen && (
                  <div className="ed-popover ed-profile-popover">
                    <div className="ed-profile-hero">
                      <div className="ed-avatar-bubble lg">{userInitial}</div>
                      <div className="ed-profile-meta">
                        <span className="ed-profile-name">{user.name}</span>
                        <span className="ed-profile-email">{user.email || "Learner"}</span>
                        <span className={`ed-role-tag role-${(user.role || "student").toLowerCase()}`}>
                          {user.role}
                        </span>
                      </div>
                    </div>

                    <div className="ed-popover-menu">
                      <Link to={getDashboardRoute()} className="ed-menu-item">
                        <LayoutDashboard size={16} />
                        <span>Dashboard</span>
                      </Link>

                      {user.role === "STUDENT" && (
                        <>
                          <Link to="/certificates" className="ed-menu-item">
                            <Award size={16} />
                            <span>My Certificates</span>
                          </Link>
                          <Link to="/wishlist" className="ed-menu-item">
                            <Heart size={16} />
                            <span>Saved Wishlist</span>
                          </Link>
                        </>
                      )}

                      <Link to="/settings" className="ed-menu-item">
                        <Settings size={16} />
                        <span>Account Settings</span>
                      </Link>
                    </div>

                    <div className="ed-popover-footer">
                      <button onClick={handleLogout} className="ed-logout-btn">
                        <LogOut size={15} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="ed-auth-group">
              <Link to="/login" className="ed-btn-ghost">
                Log In
              </Link>
              <Link to="/register" className="ed-btn-primary">
                Join Free
              </Link>
            </div>
          )}

          {/* MOBILE MENU TOGGLE */}
          <button
            className="ed-mobile-toggle"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-label="Toggle Mobile Menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* MOBILE EXPANDED DRAWER */}
      {isMobileMenuOpen && (
        <div className="ed-mobile-drawer">
          <form className="ed-mobile-search" onSubmit={handleSearchSubmit}>
            <button type="submit" className="ed-search-submit-btn" aria-label="Submit search">
              <Search size={16} />
            </button>
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="ed-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </form>
          <div className="ed-mobile-nav-links">
            <Link to="/browse" className="ed-mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
              <BookOpen size={18} />
              <span>Explore Courses</span>
            </Link>
            <Link to="/paths" className="ed-mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
              <Sparkles size={18} />
              <span>Career Paths</span>
            </Link>
            <Link to="/mentors" className="ed-mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>
              <User size={18} />
              <span>Expert Mentors</span>
            </Link>
          </div>
          {!user && (
            <div className="ed-mobile-auth">
              <Link to="/login" className="ed-btn-ghost w-full" onClick={() => setIsMobileMenuOpen(false)}>
                Log In
              </Link>
              <Link to="/register" className="ed-btn-primary w-full" onClick={() => setIsMobileMenuOpen(false)}>
                Join Free
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
