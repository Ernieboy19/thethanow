// frontend/src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import GoogleIcon from "@mui/icons-material/Google";
import AppleIcon from "@mui/icons-material/Apple";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("signup");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Form states
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleBack = () => {
    navigate("/language-setup");
  };

  const handleContinue = async (e) => {
    e.preventDefault();
    if (activeTab === "signup") {
      if (!termsAccepted) {
        alert("Please agree to the Terms of Service and Privacy Policy.");
        return;
      }
      try {
        const res = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/register`, {
          fullName,
          phoneNumber: mobile,
          email,
          password
        });
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("userId", res.data.user.id);
        navigate("/otp");
      } catch (err) {
        alert(err.response?.data?.error || "Registration failed");
      }
    } else {
      try {
        const res = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/login`, {
          identifier: email, // Using the email state to capture the email/mobile input
          password
        });
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("userId", res.data.user.id);
        navigate("/chats"); // skip OTP on login for demo
      } catch (err) {
        alert(err.response?.data?.error || "Login failed");
      }
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-bg" aria-hidden="true" />
      
      <div className="auth-content">
        <header className="auth-header">
          <h1 className="app-name">ThethaNow</h1>
          <p className="app-subtitle">Talk locally, Understand Globally.</p>
        </header>

        <main className="auth-main">
          <h2 className="main-title">Welcome to ThethaNow</h2>
          <p className="description">
            Create an account to start translating messages and conversations in real time.
          </p>

          <div className="auth-card">
            <div className="auth-tabs">
              <button
                type="button"
                className={`tab-btn ${activeTab === "signup" ? "active" : ""}`}
                onClick={() => setActiveTab("signup")}
              >
                Sign Up
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === "login" ? "active" : ""}`}
                onClick={() => setActiveTab("login")}
              >
                Log In
              </button>
            </div>

            <form className="auth-form" onSubmit={handleContinue}>
              {activeTab === "signup" ? (
                <>
                  <div className="input-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>Mobile Number</label>
                    <div className="phone-input-wrapper">
                      <div className="country-selector">
                        <span className="flag">🇿🇦</span>
                        <span className="code">+27</span>
                      </div>
                      <input
                        type="tel"
                        placeholder="XX XXX XXXX"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="input-group">
                    <label>Email or Mobile</label>
                    <input 
                      type="text" 
                      placeholder="Enter your email or mobile" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required 
                    />
                  </div>
                </>
              )}

              <div className="input-group">
                <label>Password</label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={activeTab === "signup" ? "Create a password" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
                {activeTab === "signup" && (
                  <ul className="password-reqs">
                    <li>Minimum 8 characters</li>
                    <li>At least one letter</li>
                    <li>At least one number</li>
                  </ul>
                )}
              </div>

              {activeTab === "signup" && (
                <div className="terms-checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      required
                    />
                    <span className="checkmark"></span>
                    <span className="terms-text">
                      I agree to the <a>Terms of Service</a> and <a>Privacy Policy</a>
                    </span>
                  </label>
                </div>
              )}

              <div className="auth-actions">
                <button type="button" className="back-btn" onClick={handleBack}>
                  Back
                </button>
                <button type="submit" className="continue-btn">
                  Continue
                </button>
              </div>
            </form>

            <div className="social-signin">
              <div className="divider">
                <span>OR</span>
              </div>
              <button type="button" className="social-btn google-btn" onClick={() => alert("Google Sign-In is coming soon!")}>
                <GoogleIcon className="social-icon" />
                Continue with Google
              </button>
              <button type="button" className="social-btn apple-btn" onClick={() => alert("Apple Sign-In is coming soon!")}>
                <AppleIcon className="social-icon" />
                Continue with Apple
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
