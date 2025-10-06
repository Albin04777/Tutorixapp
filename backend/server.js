// ----------------------------
// 🌐 TUTORIX BACKEND SERVER
// ----------------------------

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./DB/connection");

// Route imports
const authRoutes = require("./Routes/authRoutes");
const tutorRoutes = require("./Routes/tutorRoutes");
const studentRoutes = require("./Routes/studentRoutes");
const adminRoutes = require("./Routes/adminRoutes");

dotenv.config();

// ----------------------------
// App Initialization
// ----------------------------
const app = express();

// ----------------------------
// Database Connection
// ----------------------------
connectDB();

// ----------------------------
// Middleware
// ----------------------------
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// ----------------------------
// API Routes
// ----------------------------
app.use("/api/auth", authRoutes);      // User authentication routes
app.use("/api/tutor", tutorRoutes);    // Tutor routes (appointments, availability, etc.)
app.use("/api/student", studentRoutes);// Student routes (booking, search, etc.)
app.use("/api/admin", adminRoutes);    // Admin routes (user management, reports, etc.)

// ----------------------------
// Default Health Check Route
// ----------------------------
app.get("/", (req, res) => {
  res.status(200).send({
    message: "✅ Tutorix API is running successfully!",
    version: "1.0.0",
  });
});

// ----------------------------
// Global Error Handling
// ----------------------------
app.use((err, req, res, next) => {
  console.error("❌ Global Error:", err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// ----------------------------
// Server Startup
// ----------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Tutorix Server running on http://localhost:${PORT}`)
);
