// frontend/src/pages/Onboarding.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import TranslateIcon from "@mui/icons-material/Translate";
import MicIcon from "@mui/icons-material/Mic";
import PeopleIcon from "@mui/icons-material/People";
import "./Onboarding.css";

export default function Onboarding() {
  const navigate = useNavigate();

  const handleContinue = () => {
    // Navigate to Screen 3 (Language Setup)
    navigate("/language-setup"); 
  };

  return (
    <div className="onboarding-screen">
      {/* Background to match Screen 1 */}
      <div className="onboarding-bg" aria-hidden="true" />
      
      <div className="onboarding-content">
        <header className="onboarding-header">
          <h1 className="app-name">ThethaNow</h1>
          <p className="app-subtitle">Talk locally, Understand Globally.</p>
        </header>

        <main className="onboarding-main">
          <h2 className="main-title">Break Language Barriers Instantly</h2>
          <p className="description">
            ThethaNow helps people communicate naturally through live translation. Translate messages, voice notes and conversations in real time, making it easier to connect with friends, family, communities and people around the world. ThethaNow is designed to help everyone understand each other, regardless of language.
          </p>

          <div className="feature-cards">
            <div className="feature-card">
              <div className="icon-container">
                <TranslateIcon className="feature-icon" />
              </div>
              <div className="feature-text">
                <h3>Live Text Translation</h3>
                <p>Understand messages instantly in your preferred language.</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="icon-container">
                <MicIcon className="feature-icon" />
              </div>
              <div className="feature-text">
                <h3>Voice Translation</h3>
                <p>Translate voice notes and spoken conversations in real time.</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="icon-container">
                <PeopleIcon className="feature-icon" />
              </div>
              <div className="feature-text">
                <h3>Connect Without Limits</h3>
                <p>Communicate across languages and bring people closer together.</p>
              </div>
            </div>
          </div>
        </main>

        <footer className="onboarding-footer">
          <p className="footer-text">Built for communities. Designed for everyone.</p>
          <button className="continue-btn" onClick={handleContinue}>
            Continue
          </button>
        </footer>
      </div>
    </div>
  );
}
