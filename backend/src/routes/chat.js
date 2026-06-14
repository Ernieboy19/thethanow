// backend/src/routes/chat.js
import express from "express";
import { Message } from "../models/Message.js";
import { Room } from "../models/Room.js";
import jwt from "jsonwebtoken";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// Get active rooms for user
router.get("/rooms", authenticate, async (req, res) => {
  try {
    const rooms = await Room.find({ participants: req.user.id })
      .populate("participants", "fullName username preferredLanguage")
      .populate({
        path: "lastMessage",
        populate: { path: "sender", select: "fullName username" }
      })
      .sort({ updatedAt: -1 });
    res.json(rooms);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to fetch rooms" });
  }
});

// Create or get room between current user and target user
router.post("/rooms", authenticate, async (req, res) => {
  const { targetUserId } = req.body;
  if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

  try {
    // Check if room exists
    let room = await Room.findOne({
      participants: { $all: [req.user.id, targetUserId], $size: 2 }
    }).populate("participants", "fullName username preferredLanguage");

    if (!room) {
      room = await Room.create({ participants: [req.user.id, targetUserId] });
      room = await room.populate("participants", "fullName username preferredLanguage");
    }

    res.json(room);
  } catch (e) {
    res.status(500).json({ error: "Failed to create/get room" });
  }
});

// Get recent messages for a room
router.get("/room/:roomId", authenticate, async (req, res) => {
  const { roomId } = req.params;
  try {
    // Clear unread count for this user
    await Room.findByIdAndUpdate(roomId, {
      $set: { [`unreadCounts.${req.user.id}`]: 0 }
    });

    const msgs = await Message.find({ roomId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("sender", "fullName username preferredLanguage");
    res.json(msgs.reverse());
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

export default router;
