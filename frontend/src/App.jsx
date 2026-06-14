// frontend/src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import SplashScreen from "./pages/SplashScreen.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import LanguageSetup from "./pages/LanguageSetup.jsx";
import Login from "./pages/Login.jsx";
import OTP from "./pages/OTP.jsx";
import ProfileSetup from "./pages/ProfileSetup.jsx";
import ChatsHome from "./pages/ChatsHome.jsx";
import Chat from "./pages/Chat.jsx";

// Simple auth guard (placeholder – reads token from localStorage)
const RequireAuth = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Screen 1 — Splash / Launch */}
        <Route path="/" element={<SplashScreen />} />

        {/* Screen 2 — Onboarding */}
        <Route path="/onboarding" element={<Onboarding />} />

        {/* Screen 3 — Language Setup */}
        <Route path="/language-setup" element={<LanguageSetup />} />

        <Route path="/login" element={<Login />} />

        {/* Screen 5 — OTP */}
        <Route path="/otp" element={<OTP />} />

        {/* Screen 6 — Profile Setup */}
        <Route path="/profile-setup" element={<ProfileSetup />} />

        {/* Screen 7 — Chats Home Screen */}
        <Route
          path="/chats"
          element={
            <RequireAuth>
              <ChatsHome />
            </RequireAuth>
          }
        />
        <Route
          path="/chat/:roomId"
          element={
            <RequireAuth>
              <Chat />
            </RequireAuth>
          }
        />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
