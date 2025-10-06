import { Box, Typography } from "@mui/material";

export default function About() {
  return (
    <Box sx={{ px: 5, py: 8, maxWidth: 800, mx: "auto" }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        About Tutorix
      </Typography>

      <Typography variant="body1" color="text.secondary" paragraph>
        Tutorix is a modern platform designed to connect students with expert tutors and coaches. 
        Whether you’re preparing for exams, learning a new skill, or seeking career guidance, 
        Tutorix provides a seamless and effective learning experience.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Our Mission
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Our mission is to make learning accessible, organized, and personalized. 
        We empower students to find the right mentor, book sessions efficiently, 
        and manage their learning journey with ease.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        What We Offer
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        <strong>For Students:</strong> Browse tutors by subject, check availability, and book, reschedule, or cancel sessions anytime. <br />
        <strong>For Tutors:</strong> Manage schedules, track appointments, and connect with more learners.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Key Features
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        🔐 Secure Login &nbsp;•&nbsp; ⏰ Real-time Booking &nbsp;•&nbsp; 🔔 Notifications &nbsp;•&nbsp; ⭐ Ratings &nbsp;•&nbsp; 💳 Payment Options
      </Typography>
    </Box>
  );
}
