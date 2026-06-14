// frontend/src/pages/LanguageSetup.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Switch from "@mui/material/Switch";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import "./LanguageSetup.css";

const LANGUAGES = [
  { id: "en", name: "English", flag: "🇬🇧" },
  { id: "af", name: "Afrikaans", flag: "🇿🇦" },
  { id: "xh", name: "isiXhosa", flag: "🇿🇦" },
];

export default function LanguageSetup() {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState("en"); // Default selection
  const [autoDetect, setAutoDetect] = useState(true);
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [showOriginal, setShowOriginal] = useState(true);

  const handleBack = () => {
    navigate("/onboarding");
  };

  const handleContinue = () => {
    // Navigate to Screen 4 (mapped to /login for now)
    navigate("/login");
  };

  return (
    <div className="lang-setup-screen">
      <div className="lang-setup-bg" aria-hidden="true" />
      
      <div className="lang-setup-content">
        <header className="lang-setup-header">
          <h1 className="app-name">ThethaNow</h1>
          <p className="app-subtitle">Talk locally, Understand Globally.</p>
        </header>

        <main className="lang-setup-main">
          <h2 className="main-title">Choose Your Language</h2>
          <p className="description">
            Select the language you are most comfortable using. ThethaNow will automatically translate conversations into your preferred language.
          </p>

          <section className="section-container">
            <h3 className="section-label">My Language</h3>
            <div className="language-list">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  className={`language-card ${selectedLang === lang.id ? "selected" : ""}`}
                  onClick={() => setSelectedLang(lang.id)}
                >
                  <span className="lang-flag">{lang.flag}</span>
                  <span className="lang-name">{lang.name}</span>
                  {selectedLang === lang.id && (
                    <CheckCircleIcon className="check-icon" />
                  )}
                </button>
              ))}
            </div>
          </section>

          <section className="section-container">
            <h3 className="section-label">Translation Settings</h3>
            <div className="settings-list">
              <div className="setting-item">
                <span className="setting-text">Automatically detect incoming language</span>
                <Switch
                  checked={autoDetect}
                  onChange={(e) => setAutoDetect(e.target.checked)}
                  color="success"
                />
              </div>
              <div className="setting-item">
                <span className="setting-text">Translate messages automatically</span>
                <Switch
                  checked={autoTranslate}
                  onChange={(e) => setAutoTranslate(e.target.checked)}
                  color="success"
                />
              </div>
              <div className="setting-item">
                <span className="setting-text">Show original message with translation</span>
                <Switch
                  checked={showOriginal}
                  onChange={(e) => setShowOriginal(e.target.checked)}
                  color="success"
                />
              </div>
            </div>
          </section>

          <div className="info-card">
            <InfoOutlinedIcon className="info-icon" />
            <p>More South African and international languages will be added in future updates.</p>
          </div>
        </main>

        <footer className="lang-setup-footer">
          <button className="back-btn" onClick={handleBack}>
            Back
          </button>
          <button className="continue-btn" onClick={handleContinue}>
            Continue
          </button>
        </footer>
      </div>
    </div>
  );
}
