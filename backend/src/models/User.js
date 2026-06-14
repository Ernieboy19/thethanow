import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  username: { type: String }, // optional now, because we might register with email/phone
  email: { type: String, sparse: true, unique: true },
  phoneNumber: { type: String, sparse: true, unique: true },
  password: { type: String, required: true },
  fullName: { type: String },
  bio: { type: String, maxlength: 150 },
  preferredLanguage: { type: String, default: "en" }, // en, af, xh
  showPhoto: { type: Boolean, default: true },
  findableByPhone: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model("User", UserSchema);
