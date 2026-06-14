// backend/src/routes/auth.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// Middleware to authenticate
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

// Register
router.post("/register", async (req, res) => {
  const { username, password, email, phoneNumber, fullName } = req.body;
  if (!password) return res.status(400).json({ error: "Password required" });
  
  try {
    // Check if exists
    let query = [];
    if (username) query.push({ username });
    if (email) query.push({ email });
    if (phoneNumber) query.push({ phoneNumber });
    
    if (query.length > 0) {
      const existing = await User.findOne({ $or: query });
      if (existing) return res.status(409).json({ error: "User already exists with those credentials" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, phoneNumber, fullName, password: hashed });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: { id: user._id, username: user.username, phoneNumber: user.phoneNumber } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { identifier, password } = req.body; // identifier can be username, email, or phone
  if (!identifier || !password) return res.status(400).json({ error: "Missing fields" });

  try {
    const user = await User.findOne({
      $or: [
        { username: identifier },
        { email: identifier },
        { phoneNumber: identifier }
      ]
    });

    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });
    
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user._id, username: user.username, phoneNumber: user.phoneNumber } });
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// Update Profile
router.put("/profile", authenticate, async (req, res) => {
  const { fullName, username, bio, preferredLanguage, showPhoto, findableByPhone } = req.body;
  
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { fullName, username, bio, preferredLanguage, showPhoto, findableByPhone },
      { new: true, runValidators: true }
    );
    res.json(updatedUser);
  } catch (e) {
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// Get users to chat with (excluding self)
router.get("/users", authenticate, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } })
      .select("fullName username preferredLanguage phoneNumber");
    res.json(users);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

export default router;
