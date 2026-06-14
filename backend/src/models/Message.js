import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  content: { type: String, required: true },
  originalLanguage: { type: String, default: "en" },
  translations: { type: Map, of: String, default: {} },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now }
});

export const Message = mongoose.model("Message", MessageSchema);
