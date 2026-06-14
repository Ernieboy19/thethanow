// frontend/src/components/MessageBubble.jsx
import React from "react";
import PropTypes from "prop-types";
import "./MessageBubble.css";

export default function MessageBubble({ message, currentUserId }) {
  const isOwn = message.sender && message.sender._id === currentUserId;
  const bubbleClass = isOwn ? "bubble own" : "bubble other";
  return (
    <div className={bubbleClass}>
      {!isOwn && message.sender && (
        <div className="sender-name">{message.sender.username}</div>
      )}
      <div className="content">{message.content}</div>
      <div className="timestamp">
        {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </div>
    </div>
  );
}

MessageBubble.propTypes = {
  message: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    sender: PropTypes.shape({
      _id: PropTypes.string,
      username: PropTypes.string,
    }),
  }).isRequired,
  currentUserId: PropTypes.string.isRequired,
};
