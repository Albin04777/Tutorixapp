const express = require("express");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../Models/userSchema");
const Appointment = require("../Models/appointmentSchema");
const Notification = require("../Models/notificationSchema");
const Availability = require("../Models/availabilitySchema");

const router = express.Router();

// -------------------------
// Setup Nodemailer Transporter
// -------------------------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER, // your gmail
    pass: process.env.MAIL_PASS, // app password
  },
});

// -------------------------
// JWT Verification Middleware
// -------------------------
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer "))
    return res.status(401).json({ message: "Unauthorized: No token provided" });

  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

// -------------------------
// Get current student info
// -------------------------
router.get("/auth/me", verifyToken, async (req, res) => {
  try {
    const student = await User.findById(req.user.id).select("-password");
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    console.error("Error fetching student info:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------------------------
// Get all tutors with availabilities (optional search)
// -------------------------
router.get("/tutors", verifyToken, async (req, res) => {
  const search = req.query.search?.trim().toLowerCase() || "";

  try {
    const tutors = await User.find({ role: "tutor" })
      .select("name subjects rating qualification experience hourlyRate bio email")
      .lean();

    const availabilities = await Availability.find().lean();

    const tutorsWithAvailabilities = tutors.map((tutor) => {
      const tutorAvail = availabilities.filter(
        (a) => a.tutor.toString() === tutor._id.toString()
      );

      const mappedAvail = tutorAvail.map((a) => ({
        _id: a._id,
        date: a.date,
        slots: a.slots,
        tutorProfile: {
          subjects: a.tutorProfile?.subjects?.length ? a.tutorProfile.subjects : tutor.subjects,
          qualification: a.tutorProfile?.qualification || tutor.qualification || "N/A",
          experience: a.tutorProfile?.experience || tutor.experience || "N/A",
          hourlyRate: a.tutorProfile?.hourlyRate ?? tutor.hourlyRate ?? 0,
          bio: a.tutorProfile?.bio || tutor.bio || "",
        },
      }));

      return {
        ...tutor,
        availabilities: mappedAvail,
      };
    });

    const filteredTutors = tutorsWithAvailabilities.filter((tutor) => {
      const nameMatch = tutor.name.toLowerCase().includes(search);
      const subjectMatch = tutor.subjects?.some((s) =>
        s.toLowerCase().includes(search)
      );
      return search ? nameMatch || subjectMatch : true;
    });

    const finalTutors = filteredTutors.filter((t) => t.availabilities.length > 0);

    res.json(finalTutors);
  } catch (err) {
    console.error("Error fetching tutors:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------------------------
// Get all student appointments
// -------------------------
router.get("/appointments", verifyToken, async (req, res) => {
  try {
    const appointments = await Appointment.find({ student: req.user.id })
      .populate("tutor", "name subjects rating email")
      .sort({ date: 1, startTime: 1 })
      .lean();

    const formatted = appointments.map((apt) => ({
      _id: apt._id,
      tutorId: apt.tutor._id,
      tutorName: apt.tutor.name,
      subject: apt.subject,
      date: apt.date.toISOString().split("T")[0],
      startTime: apt.startTime,
      endTime: apt.endTime,
      status: apt.status,
      paymentStatus: apt.paymentStatus,
      notes: apt.notes || "",
    }));

    res.status(200).json(formatted);
  } catch (err) {
    console.error("Error fetching appointments:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------------------------
// Book a session (Send email to Tutor)
// -------------------------
router.post("/appointments", verifyToken, async (req, res) => {
  const { tutorId, subject, date, startTime, endTime, slotId } = req.body;

  if (!tutorId || !subject || !date || !startTime || !slotId)
    return res.status(400).json({ message: "Missing required fields" });

  try {
    const student = await User.findById(req.user.id).select("name email");
    const tutor = await User.findById(tutorId).select("name email");

    // Fetch availability
    const availability = await Availability.findOne({ tutor: tutorId, date });
    if (!availability) return res.status(404).json({ message: "Availability not found" });

    const slot = availability.slots.id(slotId);
    if (!slot) return res.status(404).json({ message: "Slot not found" });
    if (slot.isBooked) return res.status(400).json({ message: "Slot already booked" });

    // Mark slot as booked
    slot.isBooked = true;
    await availability.save();

    // Create appointment
    const appointment = await Appointment.create({
      student: req.user.id,
      tutor: tutorId,
      subject,
      date,
      startTime,
      endTime: endTime || slot.endTime,
      status: "booked",
      paymentStatus: "pending",
    });

    // Notify tutor in DB
    await Notification.create({
      user: tutorId,
      appointment: appointment._id,
      message: `New appointment booked for ${subject} on ${date} at ${startTime}`,
      type: "booking",
    });

    // ---------------------
    // Send Email to Tutor
    // ---------------------
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: tutor.email,
      subject: `📚 New Session Booked - ${subject}`,
      html: `
        <h2>Hello ${tutor.name},</h2>
        <p>You have a new booking from <b>${student.name}</b>.</p>
        <p><b>Subject:</b> ${subject}</p>
        <p><b>Date:</b> ${new Date(date).toDateString()}</p>
        <p><b>Time:</b> ${startTime} - ${endTime || slot.endTime}</p>
        <p>Please review and confirm the appointment in your Tutor Dashboard.</p>
        <br/>
        <p>Best regards,<br/>Tutorix Team</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      _id: appointment._id,
      tutorId,
      tutorName: tutor.name,
      subject,
      date,
      startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      paymentStatus: appointment.paymentStatus,
    });
  } catch (err) {
    console.error("Error booking session:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------------------------
// Get student notifications
// -------------------------
router.get("/notifications", verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json(notifications);
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
