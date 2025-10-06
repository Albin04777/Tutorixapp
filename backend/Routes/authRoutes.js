const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const svgCaptcha = require("svg-captcha");
const User = require("../Models/userSchema");
const Admin = require("../Models/adminSchema");

const router = express.Router();

// ------------------
// Generate SVG CAPTCHA (for signup only)
// ------------------
router.get("/captcha", (req, res) => {
  try {
    const captcha = svgCaptcha.create({
      size: 6,
      noise: 2,
      color: true,
      ignoreChars: "0Oo1Il", // avoid confusing chars
      background: "#f9f9f9",
      width: 180,
      height: 60,
    });

    res.status(200).json({
      data: captcha.data, // SVG data to display in frontend
      text: captcha.text, // Actual captcha text to verify
    });
  } catch (err) {
    console.error("CAPTCHA generation failed:", err);
    res.status(500).json({ message: "Failed to generate CAPTCHA" });
  }
});

// ------------------
// Signup route (with CAPTCHA validation)
// ------------------
router.post("/signup", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      subjects,
      bio,
      captchaInput,
      captchaStored,
    } = req.body;

    // Step 1: Validate CAPTCHA
    if (!captchaInput || !captchaStored) {
      return res.status(400).json({ message: "CAPTCHA is required" });
    }

    if (captchaInput.toLowerCase() !== captchaStored.toLowerCase()) {
      return res.status(400).json({ message: "Invalid CAPTCHA" });
    }

    // Step 2: Validate other fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // Step 3: Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    // Step 4: Hash password and create user
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      subjects,
      bio,
    });

    // Step 5: Generate JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({ user, token });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------
// Login route (NO CAPTCHA)
// ------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password, isAdmin } = req.body;

    // Step 1: Check credentials
    if (isAdmin) {
      // Admin login
      const admin = await Admin.findOne({ username: email });
      if (!admin) return res.status(404).json({ message: "Admin not found" });

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

      const token = jwt.sign({ id: admin._id, role: "admin" }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      return res.status(200).json({ user: admin, token });
    } else {
      // Normal user login
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: "User not found" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      return res.status(200).json({ user, token });
    }
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------
// Get current logged-in user
// ------------------
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user;
    if (decoded.role === "admin") {
      user = await Admin.findById(decoded.id).select("-password");
    } else {
      user = await User.findById(decoded.id).select("-password");
    }

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  } catch (err) {
    console.error("Auth /me Error:", err);
    res.status(401).json({ message: "Invalid token" });
  }
});

module.exports = router;