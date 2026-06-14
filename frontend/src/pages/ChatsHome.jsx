import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import AddIcon from "@mui/icons-material/Add";
import TranslateIcon from "@mui/icons-material/Translate";
import PhoneIcon from "@mui/icons-material/Phone";
import SettingsIcon from "@mui/icons-material/Settings";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import "./ChatsHome.css";

export default function ChatsHome() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [contacts, setContacts] = useState([]);
  const currentUserId = localStorage.getItem("userId");

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/chat/rooms`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRooms(res.data);
      } catch (err) {
        console.error("Failed to fetch rooms", err);
      }
    };
    fetchRooms();
  }, []);

  const openNewChat = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(res.data);
      setIsNewChatOpen(true);
    } catch (err) {
      console.error("Failed to fetch contacts", err);
    }
  };

  const closeNewChat = () => {
    setIsNewChatOpen(false);
  };

  const startChat = async (targetUserId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/chat/rooms`,
        { targetUserId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/chat/${res.data._id}`);
    } catch (err) {
      console.error("Failed to start chat", err);
    }
  };

  const handleComingSoon = (featureName) => {
    alert(`${featureName} feature is coming in a future update!`);
  };

  return (
    <div className="chats-home-screen">
      <div className="chats-home-bg" aria-hidden="true" />

      <div className="chats-home-content">
        {/* Top Header */}
        <header className="home-header">
          <div className="header-left">
            <h1 className="app-name">ThethaNow</h1>
            <p className="app-subtitle">Talk locally, Understand Globally.</p>
          </div>
          <div className="header-right">
            <button className="icon-btn" onClick={() => handleComingSoon("Search")}>
              <SearchIcon />
            </button>
            <button className="icon-btn" onClick={() => handleComingSoon("Notifications")}>
              <NotificationsIcon />
            </button>
            <div className="profile-pic-mini" onClick={() => handleComingSoon("Profile settings")}>
              <PersonOutlineIcon className="mini-person-icon" />
            </div>
          </div>
        </header>

        {/* Search Section */}
        <div className="search-section">
          <div className="search-bar">
            <SearchIcon className="search-icon-inside" />
            <input type="text" placeholder="Search chats, people or messages" />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <button className="action-btn" onClick={openNewChat}>
            <div className="action-icon-circle">
              <AddIcon />
            </div>
            <span>New Chat</span>
          </button>
          <button className="action-btn" onClick={() => handleComingSoon("Live Audio Translation")}>
            <div className="action-icon-circle">
              <TranslateIcon />
            </div>
            <span>Translate</span>
          </button>
          <button className="action-btn" onClick={() => handleComingSoon("Voice Call")}>
            <div className="action-icon-circle">
              <PhoneIcon />
            </div>
            <span>Voice Call</span>
          </button>
          <button className="action-btn" onClick={() => handleComingSoon("Settings")}>
            <div className="action-icon-circle">
              <SettingsIcon />
            </div>
            <span>Settings</span>
          </button>
        </div>

        {/* Chats Section */}
        <main className="chats-section">
          <h2 className="section-title">Recent Conversations</h2>
          <div className="chat-list">
            {rooms.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>
                No conversations yet. Tap "New Chat" to start!
              </div>
            ) : (
              rooms.map((room) => {
                const otherParticipant = room.participants.find(p => p._id !== currentUserId) || room.participants[0];
                const name = otherParticipant?.fullName || otherParticipant?.username || "Unknown";
                const initials = name.substring(0, 2).toUpperCase();
                const lastMsg = room.lastMessage?.content || "No messages yet.";
                const time = room.lastMessage ? new Date(room.lastMessage.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "";
                const unreadCount = room.unreadCounts && room.unreadCounts[currentUserId] ? room.unreadCounts[currentUserId] : 0;
                
                return (
                  <div 
                    className="chat-card" 
                    key={room._id}
                    onClick={() => navigate(`/chat/${room._id}`)}
                  >
                    <div className="chat-avatar">{initials}</div>
                    <div className="chat-info">
                      <div className="chat-header">
                        <span className="chat-name">{name}</span>
                        <span className={`chat-time ${unreadCount > 0 ? "unread-time" : ""}`}>{time}</span>
                      </div>
                      <div className="chat-preview-row">
                        <p className={`chat-message ${unreadCount > 0 ? "unread-msg" : ""}`}>{lastMsg}</p>
                        {unreadCount > 0 && <span className="unread-badge">{unreadCount}</span>}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>

      {/* Floating Action Button */}
      <button className="fab" onClick={openNewChat}>
        <AddIcon className="fab-icon" />
      </button>

      {/* New Chat Modal */}
      {isNewChatOpen && (
        <div className="new-chat-modal">
          <div className="new-chat-content">
            <div className="new-chat-header">
              <h2>Select Contact</h2>
              <button className="close-modal-btn" onClick={closeNewChat}>✕</button>
            </div>
            <div className="contact-list">
              {contacts.length === 0 ? (
                <p style={{ textAlign: 'center', padding: '20px', color: '#888' }}>No contacts found.</p>
              ) : (
                contacts.map((contact) => (
                  <div className="contact-card" key={contact._id} onClick={() => startChat(contact._id)}>
                    <div className="chat-avatar">{contact.fullName ? contact.fullName.substring(0, 2).toUpperCase() : "U"}</div>
                    <div className="chat-info" style={{ borderBottom: 'none', justifyContent: 'center' }}>
                      <span className="chat-name">{contact.fullName || contact.username}</span>
                      <span className="chat-message" style={{ fontSize: '0.8rem' }}>{contact.preferredLanguage === 'xh' ? 'isiXhosa' : contact.preferredLanguage === 'af' ? 'Afrikaans' : 'English'}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div className="nav-item active">
          <ChatBubbleOutlineIcon />
          <span>Chats</span>
        </div>
        <div className="nav-item" onClick={() => handleComingSoon("Calls")}>
          <PhoneIcon />
          <span>Calls</span>
        </div>
        <div className="nav-item" onClick={() => handleComingSoon("Live Translator")}>
          <TranslateIcon />
          <span>Translate</span>
        </div>
        <div className="nav-item" onClick={() => handleComingSoon("Profile settings")}>
          <PersonOutlineIcon />
          <span>Profile</span>
        </div>
      </nav>
    </div>
  );
}
