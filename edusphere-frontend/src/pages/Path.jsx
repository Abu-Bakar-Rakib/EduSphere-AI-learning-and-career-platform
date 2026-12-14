import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code, Server, Database, Smartphone, Cloud, Shield,
  Cpu, Layout, Globe, Activity, Layers, PenTool,
  Gamepad, Box, Zap, Search, Brain, Share2,
  Wifi, BarChart, Terminal, X, ChevronRight, ChevronLeft,
  CheckCircle2, Compass, ArrowUpRight, Grid, Disc3,
  MousePointer, Sparkles, SlidersHorizontal, Eye
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Path.css";

const ROADMAP_METAS = {
  "software-engineer": {
    accent: "#6366f1",
    gradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
    glow: "rgba(99, 102, 241, 0.35)",
    highlightSkills: ["Data Structures", "System Design", "CI/CD Pipelines", "Docker & Linux"],
  },
  "frontend": {
    accent: "#06b6d4",
    gradient: "linear-gradient(135deg, #06b6d4, #0284c7)",
    glow: "rgba(6, 182, 212, 0.35)",
    highlightSkills: ["React.js", "TypeScript", "Next.js", "Tailwind CSS"],
  },
  "backend": {
    accent: "#10b981",
    gradient: "linear-gradient(135deg, #10b981, #059669)",
    glow: "rgba(16, 185, 129, 0.35)",
    highlightSkills: ["Node.js / Go", "PostgreSQL", "gRPC & REST", "Kubernetes"],
  },
  "fullstack": {
    accent: "#8b5cf6",
    gradient: "linear-gradient(135deg, #8b5cf6, #6366f1)",
    glow: "rgba(139, 92, 246, 0.35)",
    highlightSkills: ["React & Next.js", "API Design", "Database Modeling", "Cloud Deploys"],
  },
  "ai-engineer": {
    accent: "#ec4899",
    gradient: "linear-gradient(135deg, #ec4899, #d946ef)",
    glow: "rgba(236, 72, 153, 0.35)",
    highlightSkills: ["PyTorch & ML", "LLMs & RAG", "LangChain", "Vector DBs"],
  },
  "devops": {
    accent: "#f59e0b",
    gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
    glow: "rgba(245, 158, 11, 0.35)",
    highlightSkills: ["Kubernetes", "Docker Engine", "Terraform IaC", "GitHub Actions"],
  },
  "cybersecurity": {
    accent: "#ef4444",
    gradient: "linear-gradient(135deg, #ef4444, #e11d48)",
    glow: "rgba(239, 68, 68, 0.35)",
    highlightSkills: ["Penetration Testing", "Cryptography", "Kali Linux", "SOC2 Compliance"],
  },
  "blockchain": {
    accent: "#3b82f6",
    gradient: "linear-gradient(135deg, #3b82f6, #2563eb)",
    glow: "rgba(59, 130, 246, 0.35)",
    highlightSkills: ["Solidity", "Smart Contracts", "Hardhat", "Ethers.js"],
  },
  "game-dev": {
    accent: "#14b8a6",
    gradient: "linear-gradient(135deg, #14b8a6, #0d9488)",
    glow: "rgba(20, 184, 166, 0.35)",
    highlightSkills: ["Unity & Unreal", "C# & C++", "GLSL Shaders", "Physics Engines"],
  },
  "data-scientist": {
    accent: "#a855f7",
    gradient: "linear-gradient(135deg, #a855f7, #9333ea)",
    glow: "rgba(168, 85, 247, 0.35)",
    highlightSkills: ["Python & Polars", "Statistical Models", "Feature Eng.", "Tableau"],
  },
  "mobile-dev": {
    accent: "#0ea5e9",
    gradient: "linear-gradient(135deg, #0ea5e9, #0284c7)",
    glow: "rgba(14, 165, 233, 0.35)",
    highlightSkills: ["Flutter / React Native", "Swift & Kotlin", "State Management", "CI/CD"],
  },
  "cloud-architect": {
    accent: "#f97316",
    gradient: "linear-gradient(135deg, #f97316, #ea580c)",
    glow: "rgba(249, 115, 22, 0.35)",
    highlightSkills: ["AWS / Azure / GCP", "Multi-region DR", "FinOps", "Enterprise Arch"],
  },
};

const roadmaps = [
  {
    id: "software-engineer",
    title: "Software Engineer (Generalist)",
    category: "Core Engineering",
    icon: <Code />,
    description: "The ultimate foundational path for building robust software systems from scratch.",
    steps: [
      { title: "Phase 1: CS Fundamentals", skills: ["Learn a Language (C++/Java/Python)", "Discrete Mathematics", "Data Structures", "Algorithms (Recursion, Sorting, Searching)"] },
      { title: "Phase 2: Computer Systems", skills: ["Operating Systems (Process, Threads, Memory)", "Computer Networks (TCP/UDP, DNS, HTTP)", "Database Management Systems (Normalization, SQL)"] },
      { title: "Phase 3: Professional Tooling", skills: ["Version Control (Git/GitHub)", "Command Line (Unix/Linux shell)", "Environment Setup (Docker, VMs)"] },
      { title: "Phase 4: Low-Level Design (LLD)", skills: ["Object-Oriented Programming (OOP)", "SOLID Principles", "Design Patterns (Singleton, Factory, Observer)"] },
      { title: "Phase 5: High-Level Design (HLD)", skills: ["Load Balancing", "Horizontal vs Vertical Scaling", "Microservices vs Monolith", "Caching & CDN"] },
      { title: "Phase 6: Project Lifecycle", skills: ["Testing (Unit, Integration)", "Agile Methodologies", "CI/CD Pipelines", "Code Reviews"] }
    ]
  },
  {
    id: "frontend",
    title: "Frontend Developer",
    category: "Web & Mobile",
    icon: <Layout />,
    description: "Master the art of creating responsive and interactive user experiences for the modern web.",
    steps: [
      { title: "Lvl 1: The Basics (The Web Trio)", skills: ["HTML5 (Semantic, SEO)", "CSS3 (Layouts, Selectors)", "JavaScript (DOM, ES6 Syntax)"] },
      { title: "Lvl 2: Advanced Styling", skills: ["Responsive Design", "Flexbox & Grid", "Sass/Less", "Tailwind CSS", "CSS Modules"] },
      { title: "Lvl 3: JS Mastery", skills: ["Asynchronous JS (Promises, Async/Await)", "Fetch API/Axios", "Modules", "Closures & Prototypes"] },
      { title: "Lvl 4: Modern Frameworks", skills: ["React.js (Hooks, Virtual DOM)", "Next.js (SSR, ISR, Routing)", "TypeScript (Static Typing)"] },
      { title: "Lvl 5: State & Data", skills: ["Redux Toolkit / Zustand", "Context API", "React Query / SWR"] },
      { title: "Lvl 6: Testing & Performance", skills: ["Jest & RTL", "Performance Optimization (Lighthouse)", "Accessibility (a11y)"] }
    ]
  },
  {
    id: "backend",
    title: "Backend Developer",
    category: "Cloud & Systems",
    icon: <Server />,
    description: "Build the engines that power complex applications, focus on logic, databases, and scale.",
    steps: [
      { title: "Phase 1: Choose a Runtime", skills: ["Node.js (Express/Nest)", "Java (Spring Boot)", "Go (Fiber/Gin)", "Python (Django/FastAPI)"] },
      { title: "Phase 2: Database Layer", skills: ["Relational (PostgreSQL, MySQL)", "Non-Relational (MongoDB, Cassandra)", "Indexing", "Transactions"] },
      { title: "Phase 3: API Architecture", skills: ["RESTful Standards", "GraphQL", "WebSockets (Socket.io)", "gRPC"] },
      { title: "Phase 4: Security & Authentication", skills: ["OAuth2 / JWT", "Password Hashing (Argon2)", "CORS/XSS/CSRF Prevention"] },
      { title: "Phase 5: Infrastructure & Deploys", skills: ["Docker", "Nginx / Reverse Proxies", "Message Queues (RabbitMQ/Kafka)"] },
      { title: "Phase 6: Advanced Backend", skills: ["Serverless Architecture", "Distributed Tracing", "Kubernetes Management"] }
    ]
  },
  {
    id: "fullstack",
    title: "Full-Stack Developer",
    category: "Web & Mobile",
    icon: <Layers />,
    description: "The complete package. Handle everything from database design to UI implementation.",
    steps: [
      { title: "Step 1: Frontend Professional", skills: ["React", "HTML/CSS Mastery", "Client Optimization"] },
      { title: "Step 2: Backend Mastery", skills: ["Server logic", "REST/GraphQL", "User Management"] },
      { title: "Step 3: Database & Cloud", skills: ["SQL/NoSQL Mix", "AWS/Vercel/DigitalOcean", "Firebase/Supabase"] },
      { title: "Step 4: Integration Mastery", skills: ["Testing across the stack", "Webhooks", "Real-time sync"] }
    ]
  },
  {
    id: "ai-engineer",
    title: "AI & ML Engineer",
    category: "Data & AI",
    icon: <Brain />,
    description: "Build intelligent systems and master machine learning and AI development.",
    steps: [
      { title: "Stage 1: Python & Math", skills: ["Python (Numpy/Pandas)", "Linear Algebra", "Calculus", "Basic Statistics"] },
      { title: "Stage 2: Machine Learning", skills: ["Scikit-learn", "Regression/Classification", "Clustering", "Neural Networks"] },
      { title: "Stage 3: Deep Learning", skills: ["PyTorch / TensorFlow", "CNNs / RNNs", "Computer Vision Basics"] },
      { title: "Stage 4: Natural Language (NLP)", skills: ["Transformers", "Text Processing", "Tokenization"] },
      { title: "Stage 5: Gen AI & LLMs", skills: ["LangChain", "OpenAI / HuggingFace", "Vector DBs (Pinecone, Chroma)", "RAG Architecture"] },
      { title: "Stage 6: MLOps", skills: ["Model Deployment", "Monitoring", "Version Control for Data (DVC)"] }
    ]
  },
  {
    id: "devops",
    title: "DevOps Engineer",
    category: "Cloud & Systems",
    icon: <Activity />,
    description: "Automate delivery and maintain high availability of mission-critical systems.",
    steps: [
      { title: "Phase 1: General Tooling", skills: ["Linux Internal", "Networking protocols", "SSH", "Bash/Python Scripting"] },
      { title: "Phase 2: Configuration Management", skills: ["Ansible", "Chef", "Puppet"] },
      { title: "Phase 3: CI/CD Mastery", skills: ["GitHub Actions", "Jenkins", "GitLab CI", "ArgoCD"] },
      { title: "Phase 4: Containerization", skills: ["Docker (Images, Compose)", "Kubernetes (Pods, Services, Ingress)"] },
      { title: "Phase 5: Cloud Engineering", skills: ["Infrastructure as Code (Terraform, Pulumi)", "AWS/Azure/GCP"] },
      { title: "Phase 6: Monitoring & Security", skills: ["Prometheus/Grafana", "ELK Stack", "DevSecOps (Snyk, Aqua)"] }
    ]
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Expert",
    category: "Cloud & Systems",
    icon: <Shield />,
    description: "Offense and defense. Protect the digital world from evolving threats.",
    steps: [
      { title: "Step 1: IT Fundamentals", skills: ["Networking (OSI Model)", "CompTIA A+ Content", "Linux Administration"] },
      { title: "Step 2: Security Core", skills: ["Cryptography", "Identity Access Management", "Firewalls/VPNs"] },
      { title: "Step 3: Ethical Hacking", skills: ["Penetration Testing", "Burp Suite", "Kali Linux", "THM/HTB Practice"] },
      { title: "Step 4: Digital Forensics", skills: ["Malware Analysis", "Memory Forensics", "Incident Response"] },
      { title: "Step 5: GRC (Governance & Risk)", skills: ["SOC2", "GDPR/HIPAA", "Risk Assessment"] }
    ]
  },
  {
    id: "blockchain",
    title: "Blockchain Engineer",
    category: "Core Engineering",
    icon: <Layers />,
    description: "Build the next generation of decentralized web (Web3).",
    steps: [
      { title: "Path 1: Blockchain Basics", skills: ["Cryptography", "P2P Systems", "Consensus Algorithms (PoW/PoS)"] },
      { title: "Path 2: Smart Contracts", skills: ["Solidity (Ethereum)", "Rust (Solana/Polkadot)", "Vyper"] },
      { title: "Path 3: Development Tools", skills: ["Hardhat / Foundry", "Truffle", "Ganache", "Remix"] },
      { title: "Path 4: DApp Integration", skills: ["Ethers.js / Web3.js", "IPFS", "The Graph"] }
    ]
  },
  {
    id: "game-dev",
    title: "Game Developer",
    category: "Core Engineering",
    icon: <Gamepad />,
    description: "Bring imagination to life through high-performance game engines.",
    steps: [
      { title: "Beginner: Coding for Games", skills: ["C# (for Unity) or C++ (for Unreal)", "Math for Games (Vector, Tracer)"] },
      { title: "Intermediate: Core Mechanics", skills: ["Game Engine Workflow", "Physics Engines", "Behavior Trees / AI"] },
      { title: "Advanced: Visuals & Sound", skills: ["Shader Programming (HLSL/GLSL)", "3D Animation Pipelines", "Spatial Audio"] },
      { title: "Pro: Optimization & Network", skills: ["Memory Management", "Multiplayer Sync", "Console Porting"] }
    ]
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    category: "Data & AI",
    icon: <BarChart />,
    description: "Tell stories through data. Master analytics, visualization, and prediction.",
    steps: [
      { title: "Phase 1: Statistical Foundations", skills: ["Descriptive Stats", "Hypothesis Testing", "Probability Distributions"] },
      { title: "Phase 2: Coding & Querying", skills: ["Python for Data (Pandas/Polars)", "Advanced SQL", "R Language"] },
      { title: "Phase 3: Visualization", skills: ["Tableau / PowerBI", "Plotly / Seaborn", "Storytelling with Data"] },
      { title: "Phase 4: ML Integration", skills: ["Regression Modeling", "Classification", "Feature Engineering"] }
    ]
  },
  {
    id: "mobile-dev",
    title: "Mobile App Developer",
    category: "Web & Mobile",
    icon: <Smartphone />,
    description: "Build sleek native and cross-platform apps for iOS and Android.",
    steps: [
      { title: "Phase 1: Foundations", skills: ["Dart / Flutter or React Native", "Swift (iOS) / Kotlin (Android)"] },
      { title: "Phase 2: State & Storage", skills: ["Bloc / Provider / Redux", "SQLite / Room / Realm", "Async Storage"] },
      { title: "Phase 3: Native Capabilities", skills: ["Camera / GPS / Push Notifications", "Background Tasks", "Biometrics"] },
      { title: "Phase 4: Release & CI/CD", skills: ["App Store Connect / Google Play Console", "Fastlane", "CodePush"] }
    ]
  },
  {
    id: "cloud-architect",
    title: "Cloud Solutions Architect",
    category: "Cloud & Systems",
    icon: <Cloud />,
    description: "Design resilient, highly-available, and cost-effective cloud infrastructures.",
    steps: [
      { title: "Tier 1: Cloud Core", skills: ["AWS / Azure / GCP Fundamentals", "VPC, Subnets, Gateways", "IAM Security"] },
      { title: "Tier 2: Compute & Storage", skills: ["EC2, ECS, Lambda", "S3, EBS, Glacier", "RDS, DynamoDB"] },
      { title: "Tier 3: Reliability & DR", skills: ["Multi-region Failover", "Auto-scaling Groups", "RTO / RPO Planning"] },
      { title: "Tier 4: Enterprise Migration", skills: ["Hybrid Cloud", "Direct Connect", "Cost Optimization / FinOps"] }
    ]
  }
];

const Path = () => {
  const [selectedPath, setSelectedPath] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState("wheel"); // "wheel" | "grid"
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const modalParam = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("modal") : null;
    if (modalParam) {
      const match = roadmaps.find((r) => r.id.toLowerCase().includes(modalParam.toLowerCase()));
      if (match) setSelectedPath(match);
    }
  }, []);

  // Cursor 3D dynamic tilt & glare state
  const [cursorTilt, setCursorTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50 });
  const [isHoveredOnActive, setIsHoveredOnActive] = useState(false);

  // Mouse drag & touch state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const lastWheelTime = useRef(0);
  const touchStartX = useRef(0);
  const stageRef = useRef(null);

  const categories = ["All", "Core Engineering", "Web & Mobile", "Cloud & Systems", "Data & AI"];

  const filteredRoadmaps = useMemo(() => {
    return roadmaps.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.steps.some((step) =>
          step.skills.some((sk) => sk.toLowerCase().includes(searchTerm.toLowerCase()))
        );

      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [searchTerm, selectedCategory]);

  // Keep active index safely bounded when filter/search changes
  useEffect(() => {
    setActiveIndex(0);
  }, [searchTerm, selectedCategory]);

  const nextCard = useCallback(() => {
    if (filteredRoadmaps.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % filteredRoadmaps.length);
  }, [filteredRoadmaps.length]);

  const prevCard = useCallback(() => {
    if (filteredRoadmaps.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + filteredRoadmaps.length) % filteredRoadmaps.length);
  }, [filteredRoadmaps.length]);

  // Keyboard navigation (Left / Right arrow keys & Escape to close modal)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && selectedPath) {
        setSelectedPath(null);
        return;
      }
      if (selectedPath) return; // Do not steer wheel if detail modal is open
      if (e.key === "ArrowLeft") prevCard();
      if (e.key === "ArrowRight") nextCard();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextCard, prevCard, selectedPath]);

  // Active card cursor tilt and dynamic flashlight glare
  const handleActiveCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = Math.max(-10, Math.min(10, ((y - centerY) / centerY) * -10));
    const tiltY = Math.max(-10, Math.min(10, ((x - centerX) / centerX) * 10));

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setCursorTilt({ x: tiltX, y: tiltY, glareX, glareY });
    setIsHoveredOnActive(true);
  };

  const handleActiveCardMouseLeave = () => {
    setCursorTilt({ x: 0, y: 0, glareX: 50, glareY: 50 });
    setIsHoveredOnActive(false);
  };

  // Cursor scrubber track: glide cursor across to rotate the wheel
  const handleScrubberMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetIdx = Math.min(
      filteredRoadmaps.length - 1,
      Math.floor(relX * filteredRoadmaps.length)
    );
    if (targetIdx !== activeIndex) {
      setActiveIndex(targetIdx);
    }
  };

  // Mouse wheel rotation over stage
  const handleStageWheel = (e) => {
    const now = Date.now();
    if (now - lastWheelTime.current < 200) return;
    if (Math.abs(e.deltaY) > 20 || Math.abs(e.deltaX) > 20) {
      lastWheelTime.current = now;
      if (e.deltaY > 0 || e.deltaX > 0) {
        nextCard();
      } else {
        prevCard();
      }
    }
  };

  // Mouse drag handlers
  const handleMouseDown = (e) => {
    if (e.button !== 0 || e.target.closest("button") || e.target.closest("a")) return;
    setIsDragging(true);
    setDragStartX(e.clientX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const delta = e.clientX - dragStartX;
    if (Math.abs(delta) > 55) {
      if (delta > 0) {
        prevCard();
      } else {
        nextCard();
      }
      setDragStartX(e.clientX);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch drag handlers
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta > 0) {
        prevCard();
      } else {
        nextCard();
      }
    }
  };

  // Calculate 3D cylindrical transform for each card on the wheel
  const getCardTransform = (index) => {
    const total = filteredRoadmaps.length;
    if (total === 0) return { style: {}, diff: 0, isActive: false };

    let diff = (index - activeIndex) % total;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;

    const isActive = diff === 0;
    const absDiff = Math.abs(diff);

    // Cards far away on the perimeter are faded out
    if (absDiff > 3) {
      return {
        style: {
          opacity: 0,
          pointerEvents: "none",
          transform: `translate3d(${diff > 0 ? 680 : -680}px, 0, -480px) scale(0.55)`,
          zIndex: 0,
        },
        diff,
        isActive,
      };
    }

    const xOffset = diff * 290;
    const zOffset = -absDiff * 140;
    const yRotation = diff * -25;
    const scale = Math.max(0.72, 1 - absDiff * 0.11);
    const opacity = Math.max(0.25, 1 - absDiff * 0.28);
    const zIndex = 50 - absDiff * 10;

    let transformStr = `translate3d(${xOffset}px, 0, ${zOffset}px) rotateY(${yRotation}deg) scale(${scale})`;
    if (isActive) {
      transformStr = `translate3d(0, 0, 0) rotateX(${cursorTilt.x}deg) rotateY(${cursorTilt.y}deg) scale(1)`;
    }

    return {
      style: {
        transform: transformStr,
        opacity,
        zIndex,
        pointerEvents: absDiff <= 2 ? "auto" : "none",
      },
      diff,
      isActive,
    };
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="path-page">
      <div className="path-container">
        {/* HEADER */}
        <motion.div
          className="path-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="path-header-pill">
            <Compass size={14} />
            <span>Interactive Roadmaps</span>
          </div>
          <h1>Software Engineering Career Paths</h1>

          {/* SEARCH, CATEGORIES & VIEW SWITCHER */}
          <div className="path-filter-bar">
            <div className="path-search-row">
              <div className="path-search-box">
                <Search size={18} className="path-search-icon" />
                <input
                  type="text"
                  placeholder="Search tracks or skills (e.g. Docker, React, PyTorch)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button className="path-clear-search" onClick={() => setSearchTerm("")}>
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* VIEW SWITCHER: 3D WHEEL VS GRID */}
              <div className="path-view-switcher">
                <button
                  type="button"
                  className={`path-view-btn ${viewMode === "wheel" ? "active" : ""}`}
                  onClick={() => setViewMode("wheel")}
                  title="Interactive 3D Card Wheel"
                >
                  <Disc3 size={15} />
                  <span>3D Wheel</span>
                </button>
                <button
                  type="button"
                  className={`path-view-btn ${viewMode === "grid" ? "active" : ""}`}
                  onClick={() => setViewMode("grid")}
                  title="Classic Grid View"
                >
                  <Grid size={15} />
                  <span>Grid</span>
                </button>
              </div>
            </div>

            <div className="path-category-pills">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`path-cat-btn ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* EMPTY STATE */}
        {filteredRoadmaps.length === 0 ? (
          <div className="path-empty-results">
            <Compass size={40} className="path-empty-icon" />
            <h3>No roadmaps matched "{searchTerm}"</h3>
            <p>Try searching for a different skill or choose "All" categories.</p>
            <button
              className="path-btn-reset"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === "wheel" ? (
          /* =========================================================
             3D CARD WHEEL VIEW (CURSOR INTERACTIVE ROTATION & TILT)
             ========================================================= */
          <div className="path-wheel-section">
            <div
              className="path-wheel-wrapper"
              onWheel={handleStageWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              ref={stageRef}
            >
              {/* Left / Right Floating Navigation Buttons */}
              <button
                type="button"
                className="wheel-nav-btn prev"
                onClick={prevCard}
                aria-label="Previous track"
              >
                <ChevronLeft size={24} />
              </button>

              <button
                type="button"
                className="wheel-nav-btn next"
                onClick={nextCard}
                aria-label="Next track"
              >
                <ChevronRight size={24} />
              </button>

              {/* 3D Wheel Stage */}
              <div className="path-wheel-stage">
                {filteredRoadmaps.map((path, idx) => {
                  const { style, diff, isActive } = getCardTransform(idx);
                  const meta = ROADMAP_METAS[path.id] || {
                    accent: "#6366f1",
                    gradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
                    glow: "rgba(99, 102, 241, 0.35)",
                    highlightSkills: path.steps[0]?.skills.slice(0, 3) || [],
                  };

                  return (
                    <div
                      key={path.id}
                      className={`wheel-card ${isActive ? "active" : "inactive"}`}
                      style={{
                        ...style,
                        "--card-accent": meta.accent,
                        "--card-gradient": meta.gradient,
                        "--card-glow": meta.glow,
                      }}
                      onClick={() => {
                        if (isActive) {
                          setSelectedPath(path);
                        } else {
                          setActiveIndex(idx);
                        }
                      }}
                      onMouseEnter={() => {
                        if (!isActive) setActiveIndex(idx);
                      }}
                      onMouseMove={isActive ? handleActiveCardMouseMove : undefined}
                      onMouseLeave={isActive ? handleActiveCardMouseLeave : undefined}
                    >
                      {/* Top Accent Gradient Line */}
                      <div className="wheel-card-accent-bar" style={{ background: meta.gradient }} />

                      {/* Interactive Flashlight Glare on Active Card */}
                      {isActive && isHoveredOnActive && (
                        <div
                          className="wheel-card-glare"
                          style={{
                            background: `radial-gradient(circle at ${cursorTilt.glareX}% ${cursorTilt.glareY}%, rgba(255, 255, 255, 0.18) 0%, transparent 60%)`,
                          }}
                        />
                      )}

                      {/* Header Badge & Phase Counter */}
                      <div className="wheel-card-header">
                        <span
                          className="wheel-cat-badge"
                          style={{
                            borderColor: `${meta.accent}40`,
                            color: meta.accent,
                            background: `${meta.accent}12`,
                          }}
                        >
                          <span className="wheel-cat-dot" style={{ background: meta.accent }} />
                          {path.category}
                        </span>
                        <span className="wheel-phase-count">
                          <Layers size={13} />
                          <span>{path.steps.length} Phases</span>
                        </span>
                      </div>

                      {/* Main Icon & Title */}
                      <div className="wheel-card-main">
                        <div
                          className="wheel-icon-box"
                          style={{
                            background: meta.gradient,
                            boxShadow: `0 8px 24px ${meta.glow}`,
                          }}
                        >
                          {path.icon}
                        </div>
                        <h3 className="wheel-card-title">{path.title}</h3>
                        <p className="wheel-card-desc">{path.description}</p>
                      </div>

                      {/* Key Skills Milestones Preview */}
                      <div className="wheel-skills-preview">
                        <span className="wheel-skills-label">Milestone Skills Preview:</span>
                        <div className="wheel-skills-chips">
                          {meta.highlightSkills.map((sk, sIdx) => (
                            <span key={sIdx} className="wheel-skill-chip">
                              <CheckCircle2 size={12} style={{ color: meta.accent }} />
                              <span>{sk}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="wheel-card-footer">
                        <button
                          type="button"
                          className="wheel-cta-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPath(path);
                          }}
                        >
                          <span>Explore Full Roadmap</span>
                          <ArrowUpRight size={16} />
                        </button>
                        <div className="wheel-cursor-hint">
                          <MousePointer size={12} />
                          <span>
                            {isActive ? "Click to view full curriculum" : "Hover or click to rotate into view"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* =========================================================
               INTERACTIVE CURSOR SCRUBBER & STATUS CONTROLS
               ========================================================= */}
            <div className="path-wheel-controls">
              <div className="wheel-status-bar">
                <div className="wheel-counter-pill">
                  <Compass size={14} />
                  <span>
                    Track <strong>{activeIndex + 1}</strong> of <strong>{filteredRoadmaps.length}</strong>
                  </span>
                </div>
                <span className="wheel-current-name">
                  {filteredRoadmaps[activeIndex]?.title}
                </span>
              </div>

              {/* Interactive Cursor Scrub Track */}
              <div
                className="wheel-scrubber-track"
                onMouseMove={handleScrubberMouseMove}
                onClick={handleScrubberMouseMove}
                title="Glide your cursor across to rotate the card wheel"
              >
                <div className="wheel-scrubber-bg">
                  <div
                    className="wheel-scrubber-fill"
                    style={{
                      width: `${((activeIndex + 1) / filteredRoadmaps.length) * 100}%`,
                      background:
                        ROADMAP_METAS[filteredRoadmaps[activeIndex]?.id]?.gradient || "var(--primary)",
                    }}
                  />
                </div>

                <div className="wheel-scrubber-nodes">
                  {filteredRoadmaps.map((r, rIdx) => {
                    const isCurrent = rIdx === activeIndex;
                    const rMeta = ROADMAP_METAS[r.id];
                    return (
                      <button
                        key={r.id}
                        type="button"
                        className={`wheel-node-dot ${isCurrent ? "current" : ""}`}
                        style={{
                          borderColor: isCurrent ? rMeta?.accent : undefined,
                          backgroundColor: isCurrent ? rMeta?.accent : undefined,
                          boxShadow: isCurrent ? `0 0 14px ${rMeta?.glow}` : undefined,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(rIdx);
                        }}
                        onMouseEnter={() => setActiveIndex(rIdx)}
                        aria-label={`Jump to ${r.title}`}
                      >
                        <span className="wheel-node-tooltip">{r.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cursor Hints */}
              <div className="wheel-hint-row">
                <div className="wheel-hint-chip">
                  <MousePointer size={13} />
                  <span>Glide cursor across scrubber or hover cards to rotate</span>
                </div>
                <div className="wheel-hint-chip">
                  <span className="kbd-pill">←</span>
                  <span className="kbd-pill">→</span>
                  <span>or mouse wheel / drag to spin</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* =========================================================
             CLASSIC GRID VIEW
             ========================================================= */
          <motion.div
            className="path-grid"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {filteredRoadmaps.map((path) => {
              const meta = ROADMAP_METAS[path.id] || {
                accent: "#6366f1",
                gradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
                glow: "rgba(99, 102, 241, 0.35)",
              };

              return (
                <motion.div
                  key={path.id}
                  className="path-card"
                  variants={itemVariants}
                  onClick={() => setSelectedPath(path)}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="path-card-top">
                    <div
                      className="path-card-icon"
                      style={{ background: meta.gradient, color: "#ffffff" }}
                    >
                      {path.icon}
                    </div>
                    <span className="path-stage-count">{path.steps.length} Phases</span>
                  </div>
                  <h3>{path.title}</h3>
                  <p>{path.description}</p>
                  <div className="path-card-footer">
                    <span>View Step-by-Step Path</span>
                    <ChevronRight size={16} />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* =========================================================
           ROADMAP DETAILS MODAL
           ========================================================= */}
        <AnimatePresence>
          {selectedPath && (
            <motion.div
              className="path-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPath(null)}
            >
              <motion.div
                className="path-modal"
                initial={{ scale: 0.95, y: 30, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, y: 30, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Circular Exit Cross Button in Right Corner */}
                <button
                  type="button"
                  className="close-modal"
                  onClick={() => setSelectedPath(null)}
                  aria-label="Exit roadmap view"
                  title="Exit roadmap (Esc)"
                >
                  <X size={22} strokeWidth={2.8} />
                </button>

                <div className="roadmap-header">
                  <div
                    className="path-card-icon modal-icon"
                    style={{
                      background:
                        ROADMAP_METAS[selectedPath.id]?.gradient ||
                        "linear-gradient(135deg, var(--primary), #3b82f6)",
                      color: "#ffffff",
                    }}
                  >
                    {selectedPath.icon}
                  </div>
                  <div className="roadmap-header-text">
                    <span className="roadmap-header-cat">
                      {selectedPath.category || "Engineering Roadmap"}
                    </span>
                    <h2>{selectedPath.title}</h2>
                    <p className="detailed-desc">{selectedPath.description}</p>
                  </div>
                </div>

                <div className="roadmap-content">
                  {selectedPath.steps.map((step, idx) => (
                    <motion.div
                      key={idx}
                      className="roadmap-step"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + idx * 0.05 }}
                    >
                      <div className="step-indicator">{idx + 1}</div>
                      <div className="step-body">
                        <h4>{step.title}</h4>
                        <div className="skills-tags">
                          {step.skills.map((skill, sIdx) => (
                            <span key={sIdx} className="skill-tag">
                              <CheckCircle2 size={13} className="skill-check" />
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="modal-footer-cta">
                  <div className="modal-footer-info">
                    <h4>Accelerate Your Progress</h4>
                    <p>
                      Learn these skills with structured projects and mentor review in our comprehensive catalog.
                    </p>
                  </div>
                  <div className="modal-footer-actions">
                    <button
                      type="button"
                      className="modal-exit-btn"
                      onClick={() => setSelectedPath(null)}
                      title="Exit roadmap view"
                    >
                      <X size={16} strokeWidth={2.2} />
                      <span>Exit Roadmap</span>
                    </button>
                    <Link
                      to={`/browse?search=${encodeURIComponent(selectedPath.title.split(" ")[0])}`}
                      className="modal-cta-btn"
                    >
                      <span>Browse Matching Courses</span>
                      <ArrowUpRight size={18} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Path;
