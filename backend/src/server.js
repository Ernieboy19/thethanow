// backend/src/server.js
import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRouter from "./routes/auth.js";
import chatRouter from "./routes/chat.js";
import { User } from "./models/User.js";
import { Message } from "./models/Message.js";
import { Room } from "./models/Room.js";
import { translateText } from "./utils/translator.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/chat", chatRouter);

app.get("/health", (req, res) => res.json({ status: "ok" }));

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  
  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
  });
  
  socket.on("message", async ({ roomId, content, senderId }) => {
    try {
      // 1. Fetch sender to get their preferred language
      const sender = await User.findById(senderId);
      if (!sender) return;

      const originalLanguage = sender.preferredLanguage || "en";
      
      // 2. Fetch room to find other participants and their languages
      const room = await Room.findById(roomId).populate("participants");
      if (!room) return;

      const targetLanguages = new Set();
      room.participants.forEach(p => {
        if (p._id.toString() !== senderId && p.preferredLanguage) {
          targetLanguages.add(p.preferredLanguage);
        }
      });

      // 3. Translate content for all target languages
      const translations = new Map();
      for (const targetLang of targetLanguages) {
        if (targetLang !== originalLanguage) {
          const translated = await translateText(content, originalLanguage, targetLang);
          translations.set(targetLang, translated);
        }
      }

      // 4. Save Message
      const msg = await Message.create({ 
        roomId, 
        content, 
        originalLanguage,
        translations,
        sender: senderId 
      });

      // Update room lastMessage and unreadCounts
      room.lastMessage = msg._id;
      room.participants.forEach(p => {
        const pIdStr = p._id.toString();
        if (pIdStr !== senderId) {
          const currentCount = room.unreadCounts.get(pIdStr) || 0;
          room.unreadCounts.set(pIdStr, currentCount + 1);
        }
      });
      await room.save();

      // 5. Populate sender for the frontend and emit
      await msg.populate("sender", "fullName username preferredLanguage");
      io.to(roomId).emit("message", msg);
      
    } catch (e) {
      console.error("Socket message error:", e);
    }
  });

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/whatsapp";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
