import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  Typography,
  Chip,
  Grid,
  TextField,
  Button,
} from "@mui/material";
import {
  CalendarToday as CalendarIcon,
  AccessTime as ClockIcon,
  People as UsersIcon,
  AttachMoney as DollarIcon,
  Notifications as BellIcon,
  Add as PlusIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Star as StarIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

export default function TutorDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [newStartTime, setNewStartTime] = useState("");
  const [newEndTime, setNewEndTime] = useState("");
  const [newSubject, setNewSubject] = useState("");

  // tutorProfile fields
  const [newSubjects, setNewSubjects] = useState("");
  const [newQualification, setNewQualification] = useState("");
  const [newExperience, setNewExperience] = useState("");
  const [newHourlyRate, setNewHourlyRate] = useState("");
  const [newBio, setNewBio] = useState("");

  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Cache-Control": "no-cache",
  };

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        const [userRes, apptRes, slotsRes] = await Promise.all([
          axios.get("http://localhost:5000/api/auth/me", { headers }),
          axios.get("http://localhost:5000/api/tutor/appointments", { headers }),
          axios.get("http://localhost:5000/api/tutor/availability", { headers }),
        ]);
        setUser(userRes.data);
        setAppointments(apptRes.data);
        setTimeSlots(slotsRes.data);
      } catch (err) {
        console.error("Dashboard data fetch failed:", err);
        localStorage.removeItem("token");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, navigate]);

  const handleChange = (_, newValue) => setTab(newValue);

  // Add time slot
  const handleAddTimeSlot = async () => {
    if (!newStartTime || !newEndTime || !newSubject) {
      alert("Please fill all required fields (subject, start, and end time).");
      return;
    }

    const tutorProfile = {
      subjects: newSubjects ? newSubjects.split(",").map((s) => s.trim()) : user.subjects || [],
      qualification: newQualification || user.qualification || "",
      experience: newExperience || user.experience || "",
      hourlyRate: newHourlyRate ? Number(newHourlyRate) : user.hourlyRate || 0,
      bio: newBio || user.bio || "",
    };

    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/tutor/availability",
        {
          date: selectedDate,
          startTime: newStartTime,
          endTime: newEndTime,
          subject: newSubject,
          tutorProfile,
        },
        { headers }
      );

      setTimeSlots((prev) => {
        const idx = prev.findIndex((d) => d.date === selectedDate);
        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = data;
          return updated;
        }
        return [...prev, data];
      });

      setNewStartTime("");
      setNewEndTime("");
      setNewSubject("");
      setNewSubjects("");
      setNewQualification("");
      setNewExperience("");
      setNewHourlyRate("");
      setNewBio("");
    } catch (err) {
      console.error("Failed to add slot:", err);
      alert("Error adding time slot.");
    }
  };

  // Toggle availability
  const toggleSlot = async (date, slotId, isBooked) => {
    try {
      const { data } = await axios.put(
        `http://localhost:5000/api/tutor/availability/${date}/${slotId}`,
        { isBooked: !isBooked },
        { headers }
      );
      setTimeSlots((prev) => prev.map((d) => (d.date === date ? data : d)));
    } catch (err) {
      console.error("Failed to toggle slot:", err);
    }
  };

  // Approve/Reject booking requests with paymentStatus update
  const handleBookingRequest = async (appointmentId, action) => {
    try {
      const paymentStatus = action === "approve" ? "paid" : "failed";

      const { data } = await axios.put(
        `http://localhost:5000/api/tutor/appointments/${appointmentId}`,
        { action, paymentStatus },
        { headers }
      );

      setAppointments((prev) =>
        prev.map((a) => (a._id === appointmentId ? data : a))
      );
    } catch (err) {
      console.error("Failed to update booking request:", err);
      alert(err.response?.data?.message || "Error updating booking request");
    }
  };

  if (loading) {
    return (
      <Typography variant="h6" align="center" sx={{ mt: 5 }}>
        Loading dashboard...
      </Typography>
    );
  }

  const upcomingAppointments = appointments.filter(
    (a) => new Date(`${a.date} ${a.time}`) > new Date()
  );
  const completedSessions = appointments.filter((a) => a.status === "approved").length;
  const totalStudents = new Set(appointments.map((a) => a.student?._id)).size;
  const totalEarnings = appointments.reduce((sum, a) => sum + (a.price || 50), 0);

  const overviewCards = [
    { title: "Total Students", value: totalStudents, icon: <UsersIcon />, subtitle: "Active learners" },
    { title: "Sessions Completed", value: completedSessions, icon: <CheckIcon />, subtitle: "This month" },
    { title: "Upcoming Sessions", value: upcomingAppointments.length, icon: <CalendarIcon />, subtitle: "Next 7 days" },
    { title: "Total Earnings", value: `₹${totalEarnings}`, icon: <DollarIcon />, subtitle: "This month" },
  ];

  const selectedSlots = timeSlots.find((d) => d.date === selectedDate)?.slots || [];

  return (
    <Box p={3}>
      <Typography variant="h4" mb={3} fontWeight="bold">
        Welcome, {user?.name || "Tutor"}
      </Typography>

      <Tabs
        value={tab}
        onChange={handleChange}
        centered
        textColor="primary"
        indicatorColor="primary"
        sx={{ mb: 3 }}
      >
        <Tab label="Overview" />
        <Tab label="Availability" />
        <Tab label="Appointments" />
        <Tab label="Notifications" />
      </Tabs>

      {/* Overview */}
      {tab === 0 && (
        <Grid container spacing={3}>
          {overviewCards.map((card) => (
            <Grid item xs={12} md={3} key={card.title}>
              <Card elevation={3}>
                <CardHeader avatar={card.icon} title={card.title} titleTypographyProps={{ fontWeight: "bold" }} />
                <CardContent>
                  <Typography variant="h5">{card.value}</Typography>
                  <Typography color="textSecondary">{card.subtitle}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Availability */}
      {tab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card elevation={3}>
              <CardHeader title="Select Date" />
              <CardContent>
                <TextField type="date" fullWidth value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card elevation={3}>
              <CardHeader title="Add Time Slot & Profile" />
              <CardContent>
                <Box display="flex" flexDirection="column" gap={1} mb={2}>
                  <TextField label="Subject" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} />
                  <Box display="flex" gap={1}>
                    <TextField type="time" label="Start" value={newStartTime} onChange={(e) => setNewStartTime(e.target.value)} />
                    <TextField type="time" label="End" value={newEndTime} onChange={(e) => setNewEndTime(e.target.value)} />
                  </Box>
                  <TextField label="Subjects (comma-separated)" value={newSubjects} onChange={(e) => setNewSubjects(e.target.value)} />
                  <TextField label="Qualification" value={newQualification} onChange={(e) => setNewQualification(e.target.value)} />
                  <TextField label="Experience" value={newExperience} onChange={(e) => setNewExperience(e.target.value)} />
                  <TextField type="number" label="Hourly Rate" value={newHourlyRate} onChange={(e) => setNewHourlyRate(e.target.value)} />
                  <TextField label="Bio" value={newBio} onChange={(e) => setNewBio(e.target.value)} multiline rows={2} />
                  <Button variant="contained" size="small" startIcon={<PlusIcon />} onClick={handleAddTimeSlot}>Add Slot</Button>
                </Box>

                {selectedSlots.length === 0 ? (
                  <Typography color="textSecondary">No slots for {selectedDate}</Typography>
                ) : (
                  selectedSlots.map((slot) => (
                    <Box key={slot._id} display="flex" justifyContent="space-between" alignItems="center" p={2} border="1px solid #ddd" borderRadius={2} mb={1} sx={{ backgroundColor: slot.isBooked ? "#f5f5f5" : "#e8f5e9" }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <ClockIcon fontSize="small" />
                        <Typography><strong>{slot.subject}</strong> — {slot.startTime} to {slot.endTime}</Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip label={slot.isBooked ? "Booked" : "Available"} color={slot.isBooked ? "default" : "success"} size="small" />
                        <Button variant="outlined" size="small" onClick={() => toggleSlot(selectedDate, slot._id, slot.isBooked)}>
                          {slot.isBooked ? "Mark Available" : "Mark Booked"}
                        </Button>
                      </Box>
                    </Box>
                  ))
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Appointments */}
      {tab === 2 && (
        <Card elevation={3} sx={{ mt: 3 }}>
          <CardHeader title="Student Booking Requests" />
          <CardContent>
            {appointments.length === 0 ? (
              <Typography align="center" color="textSecondary">
                No booking requests yet.
              </Typography>
            ) : (
              appointments
                .sort((a, b) => new Date(a.date + " " + a.time) - new Date(b.date + " " + b.time))
                .map((apt) => (
                  <Box
                    key={apt._id}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    p={2}
                    border="1px solid #eee"
                    borderRadius={2}
                    mb={2}
                    sx={{
                      backgroundColor:
                        apt.status === "approved"
                          ? "#e8f5e9"
                          : apt.status === "rejected"
                          ? "#ffe6e6"
                          : "#fff8e1",
                    }}
                  >
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar>
                        {apt.student?.name?.split(" ").map((n) => n[0]).join("") || "S"}
                      </Avatar>
                      <Box>
                        <Typography fontWeight="bold">{apt.student?.name}</Typography>
                        <Typography color="textSecondary">Subject: {apt.subject}</Typography>
                        <Typography color="textSecondary">Date: {apt.date} | Time: {apt.time}</Typography>
                        {apt.price && <Typography color="textSecondary">Price: ₹{apt.price}</Typography>}
                        <Typography
                          variant="body2"
                          fontWeight="bold"
                          sx={{
                            color:
                              apt.status === "approved"
                                ? "green"
                                : apt.status === "rejected"
                                ? "red"
                                : "orange",
                          }}
                        >
                          Status: {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Payment: {apt.paymentStatus || "pending"}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" gap={1}>
                      {apt.status !== "approved" && (
                        <Button
                          variant="outlined"
                          startIcon={<CheckIcon />}
                          size="small"
                          onClick={() => handleBookingRequest(apt._id, "approve")}
                        >
                          Approve
                        </Button>
                      )}
                      {apt.status !== "rejected" && (
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<CloseIcon />}
                          size="small"
                          onClick={() => handleBookingRequest(apt._id, "reject")}
                        >
                          Decline
                        </Button>
                      )}
                    </Box>
                  </Box>
                ))
            )}
          </CardContent>
        </Card>
      )}

      {/* Notifications */}
      {tab === 3 && (
        <Card elevation={3}>
          <CardHeader title="Notifications" />
          <CardContent>
            {[
              { icon: <BellIcon color="primary" />, title: "New booking request from John Smith for Mathematics", time: "1 hour ago" },
              { icon: <CalendarIcon color="success" />, title: "Session reminder: Programming session with Mike Johnson in 1 hour", time: "1 hour ago" },
              { icon: <StarIcon color="warning" />, title: "New 5-star rating from Sarah Wilson", time: "2 days ago" },
            ].map((notif, i) => (
              <Box key={i} mb={2} p={2} border="1px solid #ddd" borderRadius={2} sx={{ backgroundColor: "#fafafa" }}>
                <Box display="flex" gap={2}>
                  {notif.icon}
                  <Box>
                    <Typography>{notif.title}</Typography>
                    <Typography color="textSecondary" variant="body2">{notif.time}</Typography>
                  </Box>
                </Box>
              </Box>
            ))}
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
