import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Sparkles,
  ArrowRight,
  BookOpen,
  Users,
  Award,
  Star,
  Code2,
  Brain,
  Cloud,
  Shield,
  Database,
  Layers,
  CheckCircle2,
} from "lucide-react";
import "./Home.css";

const QUICK_TAGS = [
  "Computer Vision",
  "React & Next.js",
  "Python & Django",
  "DevOps & Docker",
  "PostgreSQL",
];

const CATEGORIES = [
  { name: "Web & Full-Stack", icon: Code2, count: "12+ Courses", color: "indigo" },
  { name: "AI & Machine Learning", icon: Brain, count: "8+ Courses", color: "purple" },
  { name: "Cloud & DevOps", icon: Cloud, count: "6+ Courses", color: "cyan" },
  { name: "Cybersecurity", icon: Shield, count: "5+ Courses", color: "rose" },
  { name: "Data Science & SQL", icon: Database, count: "7+ Courses", color: "amber" },
  { name: "System Architecture", icon: Layers, count: "4+ Courses", color: "emerald" },
];

const STATS = [
  { number: "10,000+", label: "Active Students", icon: Users },
  { number: "16+", label: "Expert-Led Courses", icon: BookOpen },
  { number: "98%", label: "Completion Rate", icon: Award },
  { number: "4.9 / 5.0", label: "Average Review", icon: Star },
];

const FEATURES = [
  {
    title: "AI Career Guidance",
    desc: "Personalized course suggestions and real-time navigation powered by our built-in career model.",
    icon: Sparkles,
  },
  {
    title: "Verified Industry Mentors",
    desc: "Learn from practicing software architects and machine learning engineers with years of experience.",
    icon: Users,
  },
  {
    title: "Official PDF Certificates",
    desc: "Earn cryptographically signed completion credentials with unique IDs verifiable on LinkedIn.",
    icon: Award,
  },
  {
    title: "Interactive Coding Quizzes",
    desc: "Reinforce key concepts with auto-graded quizzes and comprehensive answer walkthroughs.",
    icon: CheckCircle2,
  },
];

function Home() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState("");

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    if (trimmed) {
      navigate(`/browse?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/browse");
    }
  };

  return (
    <div className="ed-home">
      {/* ================= HERO SECTION ================= */}
      <section className="ed-hero">
        <div className="ed-hero-glow"></div>
        <div className="ed-hero-container">
          <div className="ed-hero-badge">
            <Sparkles size={14} className="badge-sparkle" />
            <span>AI-Driven Education & Mentorship Platform</span>
          </div>

          <h1 className="ed-hero-title">
            Master High-Impact Skills with <span className="ed-text-gradient">Intelligent Learning</span>
          </h1>

          <p className="ed-hero-subtitle">
            Explore industry-aligned computer science tracks, get direct guidance from verified mentors, and accelerate your career with AI-powered course pathways.
          </p>

          {/* HERO QUICK SEARCH */}
          <form onSubmit={handleHeroSearch} className="ed-hero-search-form">
            <Search size={20} className="ed-hero-search-icon" />
            <input
              type="text"
              placeholder="What do you want to learn? (e.g. React, Python, Cloud, AI)..."
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
            />
            <button type="submit" className="ed-hero-search-submit">
              Explore
            </button>
          </form>

          {/* POPULAR QUICK TAGS */}
          <div className="ed-hero-quick-tags">
            <span className="ed-quick-label">Trending:</span>
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className="ed-quick-tag-pill"
                onClick={() => navigate(`/browse?search=${encodeURIComponent(tag)}`)}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="ed-hero-ctas">
            <Link to="/browse" className="ed-btn-primary lg">
              <Search size={18} />
              <span>Browse All Courses</span>
              <ArrowRight size={18} />
            </Link>

            <Link to="/paths" className="ed-btn-outline lg">
              <Layers size={18} />
              <span>Explore Career Paths</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= STATS BAR ================= */}
      <section className="ed-stats-section">
        <div className="ed-section-container">
          <div className="ed-stats-grid">
            {STATS.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="ed-stat-card">
                  <div className="ed-stat-icon-wrap">
                    <Icon size={22} />
                  </div>
                  <div className="ed-stat-info">
                    <span className="ed-stat-val">{stat.number}</span>
                    <span className="ed-stat-lbl">{stat.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= TOP CATEGORIES ================= */}
      <section className="ed-categories-section">
        <div className="ed-section-container">
          <div className="ed-section-header">
            <span className="ed-section-tag">Learning Pathways</span>
            <h2>Top Technical Domains</h2>
            <p>Select a specialization to discover tailored roadmaps and courses.</p>
          </div>

          <div className="ed-categories-grid">
            {CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <div
                  key={idx}
                  className={`ed-cat-card cat-${cat.color}`}
                  onClick={() => navigate(`/browse?category=${encodeURIComponent(cat.name)}`)}
                >
                  <div className="ed-cat-icon">
                    <Icon size={24} />
                  </div>
                  <div className="ed-cat-details">
                    <h4>{cat.name}</h4>
                    <span>{cat.count}</span>
                  </div>
                  <ArrowRight size={16} className="ed-cat-arrow" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= VALUE PROPOSITION / FEATURES ================= */}
      <section className="ed-features-section">
        <div className="ed-section-container">
          <div className="ed-section-header">
            <span className="ed-section-tag">The EduSphere Standard</span>
            <h2>Why Learn With Us?</h2>
            <p>Engineered from the ground up for ambitious engineers and builders.</p>
          </div>

          <div className="ed-features-grid">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="ed-feature-card">
                  <div className="ed-feature-icon-box">
                    <Icon size={24} />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= BOTTOM CTA ================= */}
      <section className="ed-cta-section">
        <div className="ed-section-container">
          <div className="ed-cta-card">
            <div className="ed-cta-content">
              <h2>Ready to Accelerate Your Career?</h2>
              <p>
                Join thousands of software engineers, AI developers, and tech leaders mastering real-world skills on EduSphere.
              </p>
              <div className="ed-cta-buttons">
                <Link to="/register" className="ed-btn-primary lg">
                  <span>Get Started for Free</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/mentors" className="ed-btn-ghost lg">
                  <span>Meet Our Mentors</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
