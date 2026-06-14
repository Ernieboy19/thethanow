// frontend/src/pages/OTP.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import "./OTP.css";

export default function OTP() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(30);
  const inputRefs = useRef([]);

  // Timer logic
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (element, index) => {
    const value = element.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      if (otp[index] === "" && index > 0) {
        // Move back if current is empty
        inputRefs.current[index - 1].focus();
      } else {
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text/plain").slice(0, 6).split("");
    if (pastedData.some((char) => isNaN(char))) return;

    const newOtp = [...otp];
    pastedData.forEach((char, index) => {
      newOtp[index] = char;
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char;
      }
    });
    setOtp(newOtp);
    // Focus last filled input
    const nextIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextIndex].focus();
  };

  const isComplete = otp.every((digit) => digit !== "");

  const handleBack = () => {
    navigate("/login");
  };

  const handleVerify = () => {
    if (isComplete) {
      navigate("/profile-setup");
    }
  };

  return (
    <div className="otp-screen">
      <div className="otp-bg" aria-hidden="true" />
      
      <div className="otp-content">
        <header className="otp-header">
          <h1 className="app-name">ThethaNow</h1>
          <p className="app-subtitle">Talk locally, Understand Globally.</p>
        </header>

        <main className="otp-main">
          <h2 className="main-title">Verify Your Number</h2>
          <p className="description">
            We've sent a 6-digit verification code to your mobile number. Enter the code below to continue.
          </p>

          <div className="number-display">
            <span className="number">+27 XX XXX XXXX</span>
            <button className="change-number-btn" onClick={handleBack}>
              Change Number
            </button>
          </div>

          <div className="otp-card">
            <div className="otp-inputs" onPaste={handlePaste}>
              {otp.map((data, index) => (
                <input
                  className="otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength="1"
                  key={index}
                  value={data}
                  onChange={(e) => handleChange(e.target, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  ref={(el) => (inputRefs.current[index] = el)}
                />
              ))}
            </div>

            <div className="resend-section">
              <p className="resend-label">Didn't receive the code?</p>
              {timer > 0 ? (
                <p className="resend-timer">
                  Resend code in 00:{timer.toString().padStart(2, "0")}
                </p>
              ) : (
                <button
                  className="resend-btn"
                  onClick={() => setTimer(30)}
                >
                  Resend Code
                </button>
              )}
            </div>

            <div className="alternative-section">
              <div className="divider">
                <span>OR</span>
              </div>
              <p className="alt-label">Having trouble receiving SMS?</p>
              <button className="whatsapp-verify-btn">
                <WhatsAppIcon className="whatsapp-icon" />
                Verify using WhatsApp
              </button>
            </div>
          </div>

          <div className="security-notice">
            <ShieldOutlinedIcon className="security-icon" />
            <p>Your phone number is used only for account verification and account security.</p>
          </div>
        </main>

        <footer className="otp-footer">
          <button className="back-btn" onClick={handleBack}>
            Back
          </button>
          <button
            className="continue-btn"
            onClick={handleVerify}
            disabled={!isComplete}
          >
            Verify
          </button>
        </footer>
      </div>
    </div>
  );
}
