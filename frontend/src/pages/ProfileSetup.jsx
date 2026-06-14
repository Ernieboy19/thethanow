import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Switch from "@mui/material/Switch";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VerifiedIcon from "@mui/icons-material/Verified";
import PersonIcon from "@mui/icons-material/Person";
import "./ProfileSetup.css";

const LANGUAGES = [
  { id: "en", name: "English", flag: "🇬🇧" },
  { id: "af", name: "Afrikaans", flag: "🇿🇦" },
  { id: "xh", name: "isiXhosa", flag: "🇿🇦" },
];

export default function ProfileSetup() {
  const navigate = useNavigate();

  // Form state
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [selectedLang, setSelectedLang] = useState("en"); // Default from Screen 3

  // Privacy toggles
  const [showPhoto, setShowPhoto] = useState(true);
  const [findableByPhone, setFindableByPhone] = useState(true);

  const handleBack = () => {
    navigate("/otp");
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/profile`,
        {
          fullName,
          username,
          bio,
          preferredLanguage: selectedLang,
          showPhoto,
          findableByPhone
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Navigate to Screen 7 (Chats Home Screen)
      navigate("/chats");
    } catch (err) {
      alert("Failed to update profile");
    }
  };

  return (
    <div className="profile-setup-screen">
      <div className="profile-setup-bg" aria-hidden="true" />
      
      <div className="profile-setup-content">
        <header className="profile-setup-header">
          <h1 className="app-name">ThethaNow</h1>
          <p className="app-subtitle">Talk locally, Understand Globally.</p>
        </header>

        <main className="profile-setup-main">
          <h2 className="main-title">Complete Your Profile</h2>
          <p className="description">
            Set up your profile so people can recognize you and start communicating without language barriers.
          </p>

          <form onSubmit={handleFinish} className="profile-form">
            {/* Profile Photo Section */}
            <div className="photo-section">
              <div className="photo-placeholder">
                <PersonIcon className="placeholder-icon" />
              </div>
              <p className="photo-label">Add Profile Photo</p>
              <div className="photo-actions">
                <button type="button" className="photo-btn">
                  <CameraAltIcon className="action-icon" /> Camera
                </button>
                <button type="button" className="photo-btn">
                  <PhotoLibraryIcon className="action-icon" /> Gallery
                </button>
              </div>
            </div>

            {/* Personal Information */}
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Username</label>
              <div className="username-wrapper">
                <input
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  required
                />
                {username.length > 3 && (
                  <span className="availability-indicator">
                    <CheckCircleIcon className="check-icon" /> Available
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Bio (Optional)</label>
              <textarea
                placeholder="Tell people a little about yourself"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={150}
                rows={3}
              />
              <span className="char-count">{bio.length}/150</span>
            </div>

            {/* Language Section */}
            <div className="section-container">
              <h3 className="section-title">My Language</h3>
              <div className="language-selector">
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="lang-select"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Privacy Settings */}
            <div className="section-container">
              <h3 className="section-title">Privacy Settings</h3>
              <div className="settings-list">
                <div className="setting-item">
                  <span className="setting-text">Show profile photo</span>
                  <Switch
                    checked={showPhoto}
                    onChange={(e) => setShowPhoto(e.target.checked)}
                    color="success"
                  />
                </div>
                <div className="setting-item">
                  <span className="setting-text">Allow people to find me by phone number</span>
                  <Switch
                    checked={findableByPhone}
                    onChange={(e) => setFindableByPhone(e.target.checked)}
                    color="success"
                  />
                </div>
              </div>
            </div>

            {/* Account Information Card */}
            <div className="account-info-card">
              <div className="info-row">
                <span className="info-label">Phone Number:</span>
                <span className="info-value">+27 XX XXX XXXX</span>
              </div>
              <div className="info-row">
                <span className="info-label">Account Status:</span>
                <span className="info-value verified">
                  Verified <VerifiedIcon className="verified-icon" />
                </span>
              </div>
            </div>

            <footer className="profile-setup-footer">
              <button type="button" className="back-btn" onClick={handleBack}>
                Back
              </button>
              <button type="submit" className="continue-btn">
                Finish Setup
              </button>
            </footer>
          </form>
        </main>
      </div>
    </div>
  );
}
