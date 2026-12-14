import React from "react";
import { Link } from "react-router-dom";
import { Twitter, Linkedin, Github } from "lucide-react";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="ed-footer">
      <div className="ed-footer-container">
        <div className="ed-footer-content">
          {/* Brand & Copyright */}
          <div className="ed-footer-brand-wrap">
            <Link to="/" className="ed-footer-logo" aria-label="EduSphere Home">
              <div className="ed-brand-logo small">
                <span>E</span>
              </div>
              <span className="ed-brand-title">
                Edu<span className="ed-brand-accent">Sphere</span>
              </span>
            </Link>
            <span className="ed-footer-dot" aria-hidden="true">•</span>
            <p className="ed-copyright">
              © {currentYear} EduSphere Learning Studio. All rights reserved.
            </p>
          </div>

          {/* Core Navigation Links */}
          <nav className="ed-footer-nav" aria-label="Footer Navigation">
            <Link to="/browse">Courses</Link>
            <Link to="/paths">Learning Paths</Link>
            <Link to="/mentors">Mentors</Link>
            <Link to="/verify-certificate">Verify Certificate</Link>
            <Link to="/settings">Settings</Link>
          </nav>

          {/* Social Icons */}
          <div className="ed-footer-socials">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter"
              className="ed-social-btn"
            >
              <Twitter size={15} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="ed-social-btn"
            >
              <Linkedin size={15} />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="ed-social-btn"
            >
              <Github size={15} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
