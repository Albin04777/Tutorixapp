import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Tabs,
  Tab,
  Box,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Avatar,
  Chip,
  Grid,
  Rating,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const headers = { Authorization: `Bearer ${token}`, "Cache-Control": "no-cache" };

    const fetchData = async () => {
      try {
        const [userRes, apptRes, notifRes, tutorsRes] = await Promise.all([
          axios.get("http://localhost:5000/api/student/auth/me", { headers }),
          axios.get("http://localhost:5000/api/student/appointments", { headers }),
          axios.get("http://localhost:5000/api/student/notifications", { headers }),
          axios.get(`http://localhost:5000/api/student/tutors?search=${search}`, { headers }),
        ]);

        setUser(userRes.data);
        setAppointments(apptRes.data);
        setNotifications(notifRes.data);

        const allAvailabilities = tutorsRes.data.flatMap((tutor) =>
          (tutor.availabilities || []).map((a) => ({
            ...a,
            tutorId: tutor._id,
            tutorName: tutor.name,
            tutorRating: tutor.rating || 4.5,
            tutorProfile: a.tutorProfile || {
              subjects: tutor.subjects || [],
              qualification: tutor.qualification || "N/A",
              experience: tutor.experience || "N/A",
              hourlyRate: tutor.hourlyRate ?? 0,
              bio: tutor.bio || "",
            },
          }))
        );
        setAvailabilities(allAvailabilities);

        localStorage.setItem("userRole", "student");
      } catch (err) {
        console.error(err);
        localStorage.removeItem("token");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, token, search]);

  const handleChange = (_, newValue) => setTab(newValue);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  // Booking function with optimistic UI
  const handleBookSession = async (tutorId, subject, date, startTime, endTime, slotId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // Optimistically mark slot as booked
      setAvailabilities((prev) =>
        prev.map((a) =>
          a.tutorId === tutorId && a.date === date
            ? { ...a, slots: a.slots.map((s) => (s._id === slotId ? { ...s, isBooked: true } : s)) }
            : a
        )
      );

      const res = await axios.post(
        "http://localhost:5000/api/student/appointments",
        { tutorId, subject, date, startTime, endTime, slotId },
        { headers }
      );

      // Add new appointment
      setAppointments((prev) => [...prev, res.data]);
      alert("Session booked successfully!");
    } catch (err) {
      console.error("Error booking session:", err);
      alert(err.response?.data?.message || "Failed to book session");

      // Revert slot if booking failed
      setAvailabilities((prev) =>
        prev.map((a) =>
          a.tutorId === tutorId && a.date === date
            ? { ...a, slots: a.slots.map((s) => (s._id === slotId ? { ...s, isBooked: false } : s)) }
            : a
        )
      );
    }
  };

  if (loading)
    return (
      <Typography variant="h6" align="center" sx={{ mt: 5 }}>
        Loading...
      </Typography>
    );

  const upcomingAppointments = appointments.filter(
    (apt) => new Date(`${apt.date}T${apt.startTime}`) > new Date()
  );

  return (
    <Box sx={{ bgcolor: "#f9fafb", minHeight: "100vh" }}>
      {/* Navbar */}
      <AppBar position="static" color="default" sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography variant="h6" color="primary">
            Welcome, {user?.name}
          </Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Button>
              <NotificationsIcon />
            </Button>
            <Button startIcon={<LogoutIcon />} onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box sx={{ maxWidth: "1200px", mx: "auto", p: 3 }}>
        <Tabs value={tab} onChange={handleChange} textColor="primary" indicatorColor="primary">
          <Tab label="Dashboard" />
          <Tab label="Find Tutors" />
          <Tab label="Appointments" />
          <Tab label="Notifications" />
        </Tabs>

        {/* Dashboard */}
        {tab === 0 && (
          <Box mt={3}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Card>
                  <CardHeader
                    title={`Welcome back, ${user?.name}!`}
                    subheader="Here's an overview of your learning journey"
                  />
                  <CardContent>
                    <Grid container textAlign="center">
                      <Grid item xs={4}>
                        <Typography variant="h5" color="primary">
                          {appointments.length}
                        </Typography>
                        <Typography variant="body2">Total Sessions</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="h5" color="primary">
                          {upcomingAppointments.length}
                        </Typography>
                        <Typography variant="body2">Upcoming</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="h5" color="primary">
                          {new Set(appointments.map((a) => a.tutorId)).size}
                        </Typography>
                        <Typography variant="body2">Tutors</Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Find Tutors */}
        {tab === 1 && (
          <Box mt={3}>
            <Card>
              <CardHeader
                title="Available Tutor Slots"
                subheader="Book a session based on tutor availability"
              />
              <CardContent>
                <TextField
                  fullWidth
                  label="Search by subject or tutor..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  sx={{ mb: 2 }}
                />
              </CardContent>

              <Grid container spacing={3} mt={1}>
                {availabilities
                  .filter(
                    (a) =>
                      !search ||
                      a.tutorName.toLowerCase().includes(search.toLowerCase()) ||
                      a.tutorProfile.subjects?.some((s) =>
                        s.toLowerCase().includes(search.toLowerCase())
                      )
                  )
                  .map((availability) => (
                    <Grid item xs={12} md={6} lg={4} key={availability._id}>
                      <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                        <CardContent>
                          <Box display="flex" alignItems="center" gap={2} mb={2}>
                            <Avatar sx={{ bgcolor: "primary.main" }}>
                              {availability.tutorName[0]}
                            </Avatar>
                            <Box>
                              <Typography variant="h6">{availability.tutorName}</Typography>
                              <Rating
                                value={availability.tutorRating}
                                precision={0.5}
                                readOnly
                                size="small"
                                sx={{ color: "gold" }}
                              />
                            </Box>
                          </Box>

                          <Typography variant="body2">
                            Qualification: {availability.tutorProfile.qualification}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            Experience: {availability.tutorProfile.experience}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            Hourly Rate: ₹{availability.tutorProfile.hourlyRate}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            Date: {availability.date}
                          </Typography>

                          <Box display="flex" flexWrap="wrap" gap={1} mt={1} mb={1}>
                            {availability.slots?.map((slot) => (
                              <Chip
                                key={slot._id}
                                label={`${slot.subject} (${slot.startTime} - ${slot.endTime})`}
                                color={slot.isBooked ? "default" : "primary"}
                                variant="outlined"
                              />
                            ))}
                          </Box>

                          <Typography variant="body2" color="text.secondary" noWrap>
                            {availability.tutorProfile.bio}
                          </Typography>

                          <Box mt={2} display="flex" flexDirection="column" gap={1}>
                            {availability.slots?.map((slot) => (
                              <Button
                                key={slot._id}
                                variant="contained"
                                color="primary"
                                fullWidth
                                onClick={() =>
                                  handleBookSession(
                                    availability.tutorId,
                                    slot.subject,
                                    availability.date,
                                    slot.startTime,
                                    slot.endTime,
                                    slot._id
                                  )
                                }
                                disabled={slot.isBooked}
                              >
                                {slot.isBooked
                                  ? `${slot.subject} - Booked`
                                  : `${slot.subject} (${slot.startTime} - ${slot.endTime})`}
                              </Button>
                            ))}
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
              </Grid>

              {availabilities.length === 0 && (
                <Typography variant="body2" align="center" sx={{ mt: 2 }}>
                  No tutors available for the selected search.
                </Typography>
              )}
            </Card>
          </Box>
        )}

        {/* Appointments */}
        {tab === 2 && (
          <Box mt={3}>
            {appointments.length === 0 ? (
              <Typography>No appointments scheduled.</Typography>
            ) : (
              <Grid container spacing={3}>
                {appointments
                  .sort(
                    (a, b) => new Date(`${a.date}T${a.startTime}`) - new Date(`${b.date}T${b.startTime}`)
                  )
                  .map((apt) => (
                    <Grid item xs={12} md={6} lg={4} key={apt._id}>
                      <Card
                        sx={{
                          bgcolor:
                            apt.status === "cancelled" || apt.status === "rejected"
                              ? "#ffe6e6"
                              : "white",
                        }}
                      >
                        <CardContent>
                          <Box display="flex" alignItems="center" gap={1} mb={1}>
                            <Avatar sx={{ bgcolor: "primary.main" }}>
                              {apt.tutorName[0]}
                            </Avatar>
                            <Typography variant="h6">{apt.tutorName}</Typography>
                          </Box>

                          <Typography variant="body2">
                            <strong>Subject:</strong> {apt.subject}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Date:</strong> {apt.date}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Time:</strong> {apt.startTime} - {apt.endTime}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              mt: 1,
                              fontWeight: "bold",
                              color:
                                apt.status === "approved"
                                  ? "green"
                                  : apt.status === "pending"
                                  ? "orange"
                                  : "red",
                            }}
                          >
                            Status: {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
              </Grid>
            )}
          </Box>
        )}

        {/* Notifications */}
        {tab === 3 && (
          <Box mt={3}>
            {notifications.length === 0 ? (
              <Typography>No notifications.</Typography>
            ) : (
              <Grid container spacing={2}>
                {notifications
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .map((notif) => (
                    <Grid item xs={12} key={notif._id}>
                      <Card>
                        <CardContent>
                          <Typography>{notif.message}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(notif.createdAt).toLocaleString()}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
              </Grid>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
