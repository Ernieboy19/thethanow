import mongoose from "mongoose";

const RoomSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
  unreadCounts: { type: Map, of: Number, default: {} },
  updatedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

// Update updatedAt on save
RoomSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

export const Room = mongoose.model("Room", RoomSchema);
