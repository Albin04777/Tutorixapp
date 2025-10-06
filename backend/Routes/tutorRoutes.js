const express = require("express");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const Appointment = require("../Models/appointmentSchema");
const Availability = require("../Models/availabilitySchema");
const User = require("../Models/userSchema");

const router = express.Router();

// -------------------------
// Email Transporter Setup
// -------------------------
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// -------------------------
// JWT Verification Middleware
// -------------------------
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

// -------------------------
// Tutor: Get All Appointments
// -------------------------
router.get("/appointments", verifyToken, async (req, res) => {
  try {
    const tutorId = req.user.id;
    const appointments = await Appointment.find({ tutor: tutorId })
      .populate("student", "name email")
      .sort({ date: 1 });

    res.status(200).json(appointments);
  } catch (err) {
    console.error("Error fetching tutor appointments:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------------------------
// Tutor: Approve / Reject Appointment (Send Mail to Student)
// -------------------------
router.put("/appointments/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  let { action } = req.body;

  try {
    const appointment = await Appointment.findById(id)
      .populate("student", "name email")
      .populate("tutor", "name email");

    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    if (appointment.tutor._id.toString() !== req.user.id)
      return res.status(403).json({ message: "Forbidden" });

    if (action === "approve") action = "approved";
    else if (action === "reject") action = "rejected";
    else return res.status(400).json({ message: "Invalid action" });

    appointment.status = action;
    appointment.paymentStatus = action === "approved" ? "paid" : "failed";
    await appointment.save();

    // Notify student
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: appointment.student.email,
      subject:
        action === "approved"
          ? "Your Tutoring Session Has Been Approved!"
          : "Your Tutoring Session Request Was Rejected",
      html:
        action === "approved"
          ? `<h3>Hi ${appointment.student.name},</h3>
             <p>Your session with <b>${appointment.tutor.name}</b> has been <b>approved</b>.</p>
             <p><b>Subject:</b> ${appointment.subject}</p>
             <p><b>Date:</b> ${appointment.date}</p>
             <p><b>Time:</b> ${appointment.startTime} - ${appointment.endTime}</p>
             <p>We look forward to your learning journey!</p>
             <br /><b>Tutorix Team</b>`
          : `<h3>Hi ${appointment.student.name},</h3>
             <p>Your booking with <b>${appointment.tutor.name}</b> was <b>rejected</b>.</p>
             <p>You can explore other tutors and book again anytime.</p>
             <br /><b>Tutorix Team</b>`,
    });

    res.status(200).json({ message: `Appointment ${action} & email sent to student`, appointment });
  } catch (err) {
    console.error("Error updating appointment:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------------------------
// Tutor: Add Availability
// -------------------------
router.post("/availability", verifyToken, async (req, res) => {
  try {
    const { date, slots, subjects } = req.body;
    if (!date || !slots || !subjects)
      return res.status(400).json({ message: "Missing required fields" });

    const availability = await Availability.create({
      tutor: req.user.id,
      date,
      slots,
      subjects,
    });

    res.status(201).json({ message: "Availability added successfully", availability });
  } catch (err) {
    console.error("Error adding availability:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------------------------
// Tutor: Get Availability
// -------------------------
router.get("/availability", verifyToken, async (req, res) => {
  try {
    const tutorId = req.user.id;
    const availability = await Availability.find({ tutor: tutorId }).sort({ date: 1 });
    res.status(200).json(availability);
  } catch (err) {
    console.error("Error fetching availability:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
