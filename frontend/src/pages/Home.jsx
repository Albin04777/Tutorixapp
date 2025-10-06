import { Box, Typography, Button, Grid, Paper } from "@mui/material";

export default function Home() {
  return (
    <Box>
      {/* Hero Section */}
      <Grid
        container
        spacing={5}
        alignItems="center"
        sx={{ px: 5, py: 8, background: "linear-gradient(to right, #f0f9ff, #fff)" }}
      >
        <Grid item xs={12} md={6}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Find the Perfect Tutor for Your Learning Journey
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            Connect with expert tutors across subjects. Book sessions, manage schedules, and achieve your goals.
          </Typography>
          <Box mt={3}>
            <a href="/signup">
            <Button variant="contained" sx={{ mr: 2 }}>
              Book Your First Session Now
            </Button></a>
            <a href="/login">
            <Button variant="outlined">Browse Tutors</Button></a>
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <img 
            src="https://static.vecteezy.com/system/resources/previews/008/516/704/non_2x/students-learn-and-discuss-with-an-online-teacher-vector.jpg"
            alt="Learn Online"
            style={{ width: 600, borderRadius: "8px", boxShadow: "0 4px 10px rgba(0,0,0,0.1)" }}
          />
        </Grid>
      </Grid>

      {/* Features Section */}
      <Box sx={{ px: 5, py: 8, textAlign: "center" }}>
        <Typography variant="h4" gutterBottom>
          Why Choose Tutorix?
        </Typography>
        <Grid container spacing={4} justifyContent="center">
          {[
            { icon: "🔍", title: "Find a Tutor", desc: "Browse through hundreds of tutors by subject, rating, and availability." },
            { icon: "📅", title: "Manage Sessions", desc: "Easy scheduling, rescheduling, and cancellations with real-time updates." },
            { icon: "🔔", title: "Get Notifications", desc: "Stay updated with reminders, schedule changes, and announcements." },
          ].map((f, i) => (
            <Grid item xs={12} md={4} key={i}>
              <Paper sx={{ p: 4 }} elevation={2}>
                <Typography fontSize="2rem">{f.icon}</Typography>
                <Typography variant="h6" mt={2}>
                  {f.title}
                </Typography>
                <Typography color="text.secondary" mt={1}>
                  {f.desc}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
