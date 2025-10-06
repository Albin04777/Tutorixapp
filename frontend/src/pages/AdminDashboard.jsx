import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  Chip,
  Grid,
  Divider,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { People, CalendarToday, Warning, MonetizationOn, Logout } from "@mui/icons-material";
import axios from "axios";
import dayjs from "dayjs"; // For formatting dates

export default function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [issues, setIssues] = useState([]);

  // ---------------------
  // Fetch data from backend
  // ---------------------
  const fetchAdminData = async () => {
    try {
      const [usersRes, appointmentsRes, issuesRes] = await Promise.all([
        axios.get("http://localhost:5000/api/admin/users"),
        axios.get("http://localhost:5000/api/admin/appointments"),
        axios.get("http://localhost:5000/api/admin/issues"),
      ]);

      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setAppointments(Array.isArray(appointmentsRes.data) ? appointmentsRes.data : []);
      setIssues(Array.isArray(issuesRes.data) ? issuesRes.data : []);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // ---------------------
  // Filtered data
  // ---------------------
  const students = users.filter((u) => u.role === "student");
  const tutors = users.filter((u) => u.role === "tutor");

  const totalRevenue = appointments.length * 45;
  const activeBookings = appointments.filter((a) => a.status === "confirmed");
  const pendingBookings = appointments.filter((a) => a.status === "pending");

  // ---------------------
  // User actions
  // ---------------------
  const handleBlockUser = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${id}/block`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to block user");
    }
  };

  const handleUnblockUser = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${id}/unblock`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to unblock user");
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to delete user");
    }
  };

  const handleSuspendTutor = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${id}/suspend`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to suspend tutor");
    }
  };

  // ---------------------
  // Sample recent activities
  // ---------------------
  const recentActivities = [
    { id: 1, message: "New tutor registered", time: "2h ago" },
    { id: 2, message: "Session booked", time: "3h ago" },
    { id: 3, message: "Session completed", time: "5h ago" },
    { id: 4, message: "New 5-star rating submitted", time: "6h ago" },
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f9f9f9" }}>
      {/* Navbar */}
      {/* <AppBar position="static" color="default" elevation={1}>
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h6">Welcome Admin</Typography>
          <Button color="inherit" startIcon={<Logout />} onClick={onLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar> */}

      {/* Main Tabs */}
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        indicatorColor="primary"
        textColor="primary"
        variant="fullWidth"
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="Overview" />
        <Tab label="Tutors" />
        <Tab label="Students" />
        <Tab label="Appointments" />
        <Tab label="Reports" />
      </Tabs>

      {/* ----------------- Overview ----------------- */}
      {tab === 0 && (
        <Box p={3}>
                    <Typography variant="h6">Welcome Admin</Typography>

          <Grid container spacing={3}>
            {[
              {
                title: "Total Users",
                value: users.length,
                icon: <People />,
                subtitle: `${students.length} students, ${tutors.length} tutors`,
              },
              {
                title: "Active Bookings",
                value: activeBookings.length,
                icon: <CalendarToday />,
                subtitle: `${pendingBookings.length} pending`,
              },
              {
                title: "Revenue",
                value: `$${totalRevenue}`,
                icon: <MonetizationOn />,
                subtitle: "This month",
              },
              {
                title: "Issues Reported",
                value: issues.length,
                icon: <Warning />,
                subtitle: `${issues.filter((i) => i.severity === "critical").length} critical`,
              },
            ].map((stat, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Card>
                  <CardHeader title={stat.title} avatar={stat.icon} />
                  <CardContent>
                    <Typography variant="h5">{stat.value}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {stat.subtitle}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={3} mt={2}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Recent Activity" />
                <CardContent>
                  <List>
                    {recentActivities.map((act) => (
                      <ListItem key={act.id}>
                        <ListItemText primary={act.message} secondary={act.time} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Critical Issues" />
                <CardContent>
                  <List>
                    {issues
                      .filter((i) => ["critical", "high"].includes(i.severity))
                      .map((issue) => (
                        <ListItem key={issue._id || issue.id}>
                          <ListItemText
                            primary={issue.message}
                            secondary={issue.createdAt ? dayjs(issue.createdAt).format("DD MMM YYYY, HH:mm") : ""}
                          />
                          <Chip
                            label={issue.severity}
                            color={issue.severity === "critical" ? "error" : "warning"}
                          />
                        </ListItem>
                      ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* ----------------- Tutors ----------------- */}
      {tab === 1 && (
        <Box p={3}>
          <Typography variant="h6" gutterBottom>
            Tutor Management
          </Typography>
          <Grid container spacing={2}>
            {tutors.map((tutor) => (
              <Grid item xs={12} sm={6} md={4} key={tutor._id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" flexWrap="wrap">
                      <Box display="flex" gap={2}>
                        <Avatar>{tutor.name[0]}</Avatar>
                        <Box>
                          <Typography>{tutor.name}</Typography>
                          <Typography variant="body2" color="textSecondary">
                            {tutor.email}
                          </Typography>
                          <Box mt={1}>
                            {Array.isArray(tutor.subjects) &&
                              tutor.subjects.map((s) => (
                                <Chip key={s} label={s} size="small" sx={{ mr: 1 }} />
                              ))}
                          </Box>
                          <Typography
                            variant="body2"
                            color={tutor.isBlocked ? "error" : tutor.isSuspended ? "warning" : "green"}
                          >
                            {tutor.isBlocked
                              ? "Blocked"
                              : tutor.isSuspended
                              ? "Suspended"
                              : "Active"}
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" gap={1}>
                        {tutor.isBlocked ? (
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            onClick={() => handleUnblockUser(tutor._id)}
                          >
                            Unblock
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={() => handleBlockUser(tutor._id)}
                          >
                            Block
                          </Button>
                        )}
                        {!tutor.isSuspended && (
                          <Button
                            variant="outlined"
                            color="warning"
                            size="small"
                            onClick={() => handleSuspendTutor(tutor._id)}
                          >
                            Suspend
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => handleDeleteUser(tutor._id)}
                        >
                          Delete
                        </Button>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* ----------------- Students ----------------- */}
      {tab === 2 && (
        <Box p={3}>
          <Typography variant="h6" gutterBottom>
            Student Management
          </Typography>
          <Grid container spacing={2}>
            {students.map((s) => (
              <Grid item xs={12} sm={6} md={4} key={s._id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" flexWrap="wrap">
                      <Box display="flex" gap={2}>
                        <Avatar>{s.name[0]}</Avatar>
                        <Box>
                          <Typography>{s.name}</Typography>
                          <Typography variant="body2" color="textSecondary">
                            {s.email}
                          </Typography>
                          <Typography variant="body2" color={s.isBlocked ? "error" : "green"}>
                            {s.isBlocked ? "Blocked" : "Active"}
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" flexDirection="column" alignItems="flex-end" gap={1}>
                        {s.isBlocked ? (
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            onClick={() => handleUnblockUser(s._id)}
                          >
                            Unblock
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={() => handleBlockUser(s._id)}
                          >
                            Block
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => handleDeleteUser(s._id)}
                        >
                          Delete
                        </Button>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* ----------------- Appointments ----------------- */}
      {tab === 3 && (
        <Box p={3}>
          <Typography variant="h6" gutterBottom>
            Appointment Monitoring
          </Typography>
          <Tabs value={subTab} onChange={(_, v) => setSubTab(v)} sx={{ mb: 2 }}>
            <Tab label="Active" />
            <Tab label="Pending" />
            <Tab label="Completed" />
          </Tabs>
          <Divider sx={{ mb: 2 }} />

          {subTab === 0 &&
            activeBookings.map((apt) => (
              <Card key={apt._id} sx={{ mb: 2 }}>
                <CardContent>
                  <Typography>
                    {apt.student?.name || apt.studentName} ↔ {apt.tutor?.name || apt.tutorName}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {apt.subject} | {apt.date} {apt.time}
                  </Typography>
                  <Chip label={apt.status} color="primary" />
                </CardContent>
              </Card>
            ))}

          {subTab === 1 &&
            pendingBookings.map((apt) => (
              <Card key={apt._id} sx={{ mb: 2 }}>
                <CardContent>
                  <Typography>
                    {apt.student?.name || apt.studentName} → {apt.tutor?.name || apt.tutorName}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {apt.subject} | {apt.date} {apt.time}
                  </Typography>
                  <Chip label={apt.status} color="warning" />
                </CardContent>
              </Card>
            ))}

          {subTab === 2 && (
            <Typography color="textSecondary">Completed sessions will appear here</Typography>
          )}
        </Box>
      )}

      {/* ----------------- Reports ----------------- */}
      {tab === 4 && (
        <Box p={3}>
          <Typography variant="h6" gutterBottom>
            Reports & Issues
          </Typography>
          {issues.map((issue) => (
            <Card key={issue._id} sx={{ mb: 2 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" flexWrap="wrap">
                  <Box>
                    <Typography variant="subtitle1">{issue.type} Issue</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {issue.message}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {issue.createdAt ? dayjs(issue.createdAt).format("DD MMM YYYY, HH:mm") : ""}
                    </Typography>
                  </Box>
                  <Chip
                    label={issue.severity}
                    color={
                      issue.severity === "critical"
                        ? "error"
                        : issue.severity === "high"
                        ? "warning"
                        : "default"
                    }
                  />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}
