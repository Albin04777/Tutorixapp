const express = require("express");
const router = express.Router();
const User = require("../Models/userSchema");
const Appointment = require("../Models/appointmentSchema");
const Issue = require("../Models/issueSchema");

// ----------------------------
// Get all users (students & tutors)
// ----------------------------
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Server error fetching users" });
  }
});

// ----------------------------
// Get all appointments with populated student/tutor names
// ----------------------------
router.get("/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("student", "name email")
      .populate("tutor", "name email subject");

    res.status(200).json(appointments);
  } catch (err) {
    console.error("Error fetching appointments:", err);
    res.status(500).json({ message: "Server error fetching appointments" });
  }
});

// ----------------------------
// Get reported issues with reporter info
// ----------------------------
router.get("/issues", async (req, res) => {
  try {
    const issues = await Issue.find()
      .populate("reportedBy", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json(issues);
  } catch (err) {
    console.error("Error fetching issues:", err);
    res.status(500).json({ message: "Server error fetching issues" });
  }
});

// ----------------------------
// Suspend a tutor
// ----------------------------
router.put("/users/:id/suspend", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role !== "tutor")
      return res.status(400).json({ message: "Only tutors can be suspended" });

    user.isSuspended = true;
    await user.save();
    res.status(200).json({ message: "Tutor suspended successfully", user });
  } catch (err) {
    console.error("Error suspending tutor:", err);
    res.status(500).json({ message: "Server error suspending tutor" });
  }
});

// ----------------------------
// Block a user (students or tutors)
// ----------------------------
router.put("/users/:id/block", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBlocked = true;
    await user.save();
    res.status(200).json({ message: "User blocked successfully", user });
  } catch (err) {
    console.error("Error blocking user:", err);
    res.status(500).json({ message: "Server error blocking user" });
  }
});

// ----------------------------
// Unblock a user
// ----------------------------
router.put("/users/:id/unblock", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBlocked = false;
    await user.save();
    res.status(200).json({ message: "User unblocked successfully", user });
  } catch (err) {
    console.error("Error unblocking user:", err);
    res.status(500).json({ message: "Server error unblocking user" });
  }
});

// ----------------------------
// Delete a user
// ----------------------------
router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "User deleted successfully", user });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ message: "Server error deleting user" });
  }
});

module.exports = router;
