import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Brain,
  Code2,
  Cloud,
  Shield,
  ArrowRight,
  Sparkles,
  Clock,
  TrendingUp,
  CheckCircle2,
  Award,
} from "lucide-react";
import "./CareerTrackNavigator.css";

const TRACKS = {
  ai: {
    id: "ai",
    name: "AI & Machine Learning",
    categoryQuery: "AI & Machine Learning",
    icon: Brain,
    badge: "Most Popular",
    salary: "$152,000 / yr",
    growth: "+38% YoY Demand",
    duration: "14 Weeks (Self-paced)",
    summary: "From vector mathematics to deploying production computer vision and transformer models.",
    steps: [
      {
        num: "01",
        stage: "FOUNDATION",
        title: "Python & Linear Algebra",
        desc: "NumPy matrix algebra, multidimensional tensors & vector calculus for ML algorithms.",
        badge: "Core",
      },
      {
        num: "02",
        stage: "DEEP DIVE",
        title: "OpenCV Computer Vision",
        desc: "Feature extraction, morphological transforms, real-time webcam streams & contour detection.",
        badge: "Specialized",
      },
      {
        num: "03",
        stage: "PRODUCTION",
        title: "PyTorch & Transformers",
        desc: "ResNet, Vision Transformers, custom loss functions & GPU-accelerated inference pipelines.",
        badge: "Advanced",
      },
      {
        num: "04",
        stage: "CREDENTIAL",
        title: "Capstone & Accredited Certificate",
        desc: "Verified portfolio deployment, automated assessment scoring & official LinkedIn diploma.",
        badge: "Diploma",
      },
    ],
  },
  fullstack: {
    id: "fullstack",
    name: "Full-Stack Architecture",
    categoryQuery: "Web & Full-Stack",
    icon: Code2,
    badge: "High Hiring Volume",
    salary: "$138,000 / yr",
    growth: "+24% YoY Demand",
    duration: "12 Weeks (Self-paced)",
    summary: "Architect modern web ecosystems with React 19, Django REST Framework, Postgres, and scalable state.",
    steps: [
      {
        num: "01",
        stage: "FOUNDATION",
        title: "Modern JavaScript & React",
        desc: "ESNext async primitives, custom hooks, Virtual DOM optimization & responsive component architecture.",
        badge: "Core",
      },
      {
        num: "02",
        stage: "DEEP DIVE",
        title: "Django REST Framework & SQL",
        desc: "Relational database modeling, JWT authentication, serializers, transactional integrity & permissions.",
        badge: "Specialized",
      },
      {
        num: "03",
        stage: "PRODUCTION",
        title: "Distributed Systems & Caching",
        desc: "Redis session stores, asynchronous background workers, microservice communication & WebSockets.",
        badge: "Advanced",
      },
      {
        num: "04",
        stage: "CREDENTIAL",
        title: "Production Release & Certificate",
        desc: "Docker containerization, CI/CD pipeline automation & accredited graduation diploma.",
        badge: "Diploma",
      },
    ],
  },
  cloud: {
    id: "cloud",
    name: "Cloud & DevOps",
    categoryQuery: "Cloud & DevOps",
    icon: Cloud,
    badge: "Enterprise Standard",
    salary: "$148,000 / yr",
    growth: "+31% YoY Demand",
    duration: "10 Weeks (Self-paced)",
    summary: "Master container orchestration, automated infrastructure as code, and resilient cloud architecture.",
    steps: [
      {
        num: "01",
        stage: "FOUNDATION",
        title: "Linux & Shell Scripting",
        desc: "Kernel primitives, process management, POSIX permissions & bash automation scripts.",
        badge: "Core",
      },
      {
        num: "02",
        stage: "DEEP DIVE",
        title: "Docker & Containerization",
        desc: "Multi-stage Dockerfiles, image optimization, bridge networking & volume persistence.",
        badge: "Specialized",
      },
      {
        num: "03",
        stage: "PRODUCTION",
        title: "Kubernetes & Ingress",
        desc: "Cluster orchestration, StatefulSets, ingress controllers, Helm charts & zero-downtime rollouts.",
        badge: "Advanced",
      },
      {
        num: "04",
        stage: "CREDENTIAL",
        title: "Terraform & Official Certificate",
        desc: "Infrastructure as Code, AWS cloud deployments & verified accreditation credential.",
        badge: "Diploma",
      },
    ],
  },
  cyber: {
    id: "cyber",
    name: "Cybersecurity Engineering",
    categoryQuery: "Cybersecurity",
    icon: Shield,
    badge: "Critical Infrastructure",
    salary: "$145,000 / yr",
    growth: "+42% YoY Demand",
    duration: "12 Weeks (Self-paced)",
    summary: "Protect modern systems with defensive engineering, threat modeling, and ethical vulnerability analysis.",
    steps: [
      {
        num: "01",
        stage: "FOUNDATION",
        title: "Networking & Cryptography",
        desc: "TCP/IP handshake internals, TLS/SSL cipher suites, symmetric/asymmetric encryption & PKI.",
        badge: "Core",
      },
      {
        num: "02",
        stage: "DEEP DIVE",
        title: "OWASP Top 10 Mitigation",
        desc: "Defending against SQL injection, XSS, CSRF, broken access control & SSRF vulnerabilities.",
        badge: "Specialized",
      },
      {
        num: "03",
        stage: "PRODUCTION",
        title: "Penetration Testing & Auditing",
        desc: "BurpSuite interception, automated security scanners, container security & incident response.",
        badge: "Advanced",
      },
      {
        num: "04",
        stage: "CREDENTIAL",
        title: "Security Clearance & Certificate",
        desc: "Full system audit case study, defensive posture assessment & certified security diploma.",
        badge: "Diploma",
      },
    ],
  },
};

const CareerTrackNavigator = () => {
  const navigate = useNavigate();
  const [activeTrack, setActiveTrack] = useState("ai");

  const current = TRACKS[activeTrack];

  return (
    <section className="ctn-section">
      <div className="ctn-container">
        {/* HEADER */}
        <div className="ctn-header">
          <div className="ctn-header-badge">
            <Sparkles size={14} />
            <span>Interactive Learning Pathways</span>
          </div>
          <h2>Explore Your Career Trajectory</h2>
          <p>
            Choose a technical domain to visualize the complete milestone progression, target technologies, and earning potential.
          </p>
        </div>

        {/* INTERACTIVE TRACK SELECTOR TABS */}
        <div className="ctn-tabs-bar" role="tablist">
          {Object.values(TRACKS).map((t) => {
            const Icon = t.icon;
            const isActive = t.id === activeTrack;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={isActive}
                className={`ctn-tab-btn ${isActive ? "active" : ""}`}
                onClick={() => setActiveTrack(t.id)}
              >
                <div className="ctn-tab-icon">
                  <Icon size={18} />
                </div>
                <div className="ctn-tab-text">
                  <span className="ctn-tab-name">{t.name}</span>
                  {t.badge && <span className="ctn-tab-pill">{t.badge}</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* TRACK CARD / ROADMAP STAGE */}
        <div className="ctn-stage-card">
          {/* TRACK META BAR */}
          <div className="ctn-meta-strip">
            <div className="ctn-meta-left">
              <div className="ctn-domain-pill">
                <current.icon size={16} />
                <span>{current.name}</span>
              </div>
              <p className="ctn-domain-summary">{current.summary}</p>
            </div>

            <div className="ctn-meta-stats">
              <div className="ctn-stat-block">
                <span className="ctn-stat-title">Avg Market Salary</span>
                <span className="ctn-stat-value emerald">{current.salary}</span>
              </div>
              <div className="ctn-stat-divider"></div>
              <div className="ctn-stat-block">
                <span className="ctn-stat-title">Market Demand</span>
                <span className="ctn-stat-value indigo">
                  <TrendingUp size={14} className="inline mr-1" />
                  {current.growth}
                </span>
              </div>
              <div className="ctn-stat-divider"></div>
              <div className="ctn-stat-block">
                <span className="ctn-stat-title">Track Length</span>
                <span className="ctn-stat-value">
                  <Clock size={14} className="inline mr-1" />
                  {current.duration}
                </span>
              </div>
            </div>
          </div>

          {/* ROADMAP MILESTONE CARDS */}
          <div className="ctn-steps-grid">
            {current.steps.map((s, idx) => {
              const isFinal = idx === current.steps.length - 1;
              return (
                <div key={idx} className={`ctn-step-card ${isFinal ? "is-final-step" : ""}`}>
                  <div className="ctn-step-header">
                    <span className="ctn-step-idx">STEP {s.num}</span>
                    <span className={`ctn-step-badge ${isFinal ? "cert-badge" : ""}`}>
                      {isFinal ? <Award size={12} className="inline mr-1" /> : <CheckCircle2 size={12} className="inline mr-1" />}
                      {s.stage}
                    </span>
                  </div>

                  <h4 className="ctn-step-title">{s.title}</h4>
                  <p className="ctn-step-desc">{s.desc}</p>

                  <div className="ctn-step-footer">
                    <span className="ctn-tag-pill">{s.badge}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* BOTTOM CTAS */}
          <div className="ctn-actions-bar">
            <div className="ctn-actions-info">
              <Sparkles size={16} className="text-indigo-400" />
              <span>Includes verified mentor review, interactive coding assessments, and LinkedIn certificate.</span>
            </div>

            <div className="ctn-actions-group">
              <button
                className="ctn-btn-explore"
                onClick={() => navigate(`/browse?category=${encodeURIComponent(current.categoryQuery)}`)}
              >
                <span>Explore {current.name} Courses</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CareerTrackNavigator;
