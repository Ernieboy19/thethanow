// frontend/src/pages/Chat.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CallIcon from "@mui/icons-material/Call";
import VideocamIcon from "@mui/icons-material/Videocam";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import MicIcon from "@mui/icons-material/Mic";
import SendIcon from "@mui/icons-material/Send";
import TranslateIcon from "@mui/icons-material/Translate";
import Switch from "@mui/material/Switch";
import "./Chat.css";

export default function Chat() {
  const navigate = useNavigate();
  const { roomId } = useParams();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [translateBeforeSend, setTranslateBeforeSend] = useState(true);
  const currentUserId = localStorage.getItem("userId");
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const [roomData, setRoomData] = useState(null);

  useEffect(() => {
    // 1. Connect to Socket
    socketRef.current = io(import.meta.env.VITE_API_URL || "http://localhost:5000");
    
    if (roomId) {
      socketRef.current.emit("joinRoom", roomId);
    }

    // 2. Fetch History
    const fetchMessages = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/chat/room/${roomId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessages(res.data);
      } catch (err) {
        console.error("Failed to fetch messages");
      }
    };
    fetchMessages();

    // 3. Listen for new messages
    socketRef.current.on("message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [roomId]);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleBack = () => {
    navigate("/chats");
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (message.trim() && socketRef.current) {
      socketRef.current.emit("message", {
        roomId,
        content: message.trim(),
        senderId: currentUserId
      });
      setMessage("");
    }
  };

  const handleComingSoon = (featureName) => {
    alert(`${featureName} feature is coming in a future update!`);
  };

  return (
    <div className="chat-screen">
      <div className="chat-bg" aria-hidden="true" />

      {/* Top Header */}
      <header className="chat-header">
        <div className="chat-header-left">
          <button className="back-btn" onClick={handleBack}>
            <ArrowBackIcon />
          </button>
          <div className="chat-profile-pic">Chat</div>
          <div className="chat-user-info">
            <h2 className="chat-name">Live Conversation</h2>
            <span className="chat-status">Online</span>
          </div>
        </div>
        <div className="chat-header-right">
          <button className="icon-btn" onClick={() => handleComingSoon("Voice Call")}>
            <CallIcon />
          </button>
          <button className="icon-btn" onClick={() => handleComingSoon("Video Call")}>
            <VideocamIcon />
          </button>
          <button className="icon-btn" onClick={() => handleComingSoon("Chat Options")}>
            <MoreVertIcon />
          </button>
        </div>
      </header>

      {/* Translation Status Bar */}
      <div className="translation-status-bar">
        <div className="status-indicator">
          <span className="dot active"></span>
          <span className="status-text">Live Translation Active</span>
        </div>
        <div className="language-pair">
          <TranslateIcon className="small-translate-icon" />
          <span>Auto-Translating</span>
        </div>
      </div>

      {/* Chat Area */}
      <main className="chat-area">
        <div className="messages-container">
          {messages.map((msg, idx) => {
            const isSent = msg.sender?._id === currentUserId || msg.sender === currentUserId;
            
            // To get our preferred translation, we just look at the translations map if we are the receiver
            // In a real app we know our own language, here we'll just check if there's any translation available.
            // Assuming we are receiving it, we find the first translation that is NOT the original language.
            const translationKeys = msg.translations ? Object.keys(msg.translations) : [];
            const hasTranslation = translationKeys.length > 0;
            const translatedText = hasTranslation ? msg.translations[translationKeys[0]] : null;

            return (
              <div key={msg._id || idx} className={`message ${isSent ? "sent" : "received"}`}>
                <div className="bubble">
                  {/* For received messages with a translation, show original small, translation big. 
                      For sent messages, show original big, translation small (or just original) */}
                  {isSent ? (
                    <>
                      <p className="original-text">{msg.content}</p>
                      <span className="lang-label">Original • {msg.originalLanguage || "en"}</span>
                      {translatedText && (
                        <>
                          <div className="translation-divider"></div>
                          <p className="translated-text" style={{ fontSize: '0.8rem', opacity: 0.8 }}>{translatedText}</p>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      {translatedText ? (
                        <>
                          <p className="original-text" style={{ fontSize: '0.8rem', opacity: 0.8 }}>{msg.content}</p>
                          <span className="lang-label">Original • {msg.originalLanguage || "unknown"}</span>
                          <div className="translation-divider"></div>
                          <p className="translated-text">{translatedText}</p>
                        </>
                      ) : (
                        <p className="original-text">{msg.content}</p>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Message Input Area */}
      <footer className="chat-footer">
        <div className="smart-option">
          <span className="smart-option-text">Translate before sending</span>
          <Switch
            size="small"
            checked={translateBeforeSend}
            onChange={(e) => setTranslateBeforeSend(e.target.checked)}
            color="success"
          />
        </div>

        <form className="input-area" onSubmit={handleSend}>
          <button type="button" className="action-btn attachment-btn" onClick={() => handleComingSoon("Attachments")}>
            <AttachFileIcon />
          </button>
          
          <input
            type="text"
            className="message-input"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          {message.trim() ? (
            <button type="submit" className="action-btn send-btn">
              <SendIcon />
            </button>
          ) : (
            <button type="button" className="action-btn mic-btn" onClick={() => handleComingSoon("Voice Notes")}>
              <MicIcon />
            </button>
          )}
        </form>
      </footer>
    </div>
  );
}
