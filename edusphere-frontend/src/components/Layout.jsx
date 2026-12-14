import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AiOverlay from "./AiOverlay";

const Layout = () => {
  const [isAiOpen, setIsAiOpen] = useState(false);

  return (
    <div className="app-layout">
      <Navbar />

      {/* Push content below fixed navbar */}
      <main className="app-content">
        <Outlet />
      </main>

      <Footer />

      {/* FLOATING AI ASSISTANT TRIGGER & DRAWER */}
      {isAiOpen ? (
        <AiOverlay onClose={() => setIsAiOpen(false)} />
      ) : (
        <button
          className="ed-ai-launcher"
          onClick={() => setIsAiOpen(true)}
          aria-label="Open AI Career Advisor"
        >
          <div className="ed-launcher-badge">
            <Sparkles size={15} />
          </div>
          <span>AI Advisor</span>
        </button>
      )}
    </div>
  );
};

export default Layout;
