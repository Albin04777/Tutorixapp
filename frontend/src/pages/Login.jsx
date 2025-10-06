import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, TextField, Typography, Button, Paper } from "@mui/material";
import axios from "axios"; // Make sure axios is installed: npm install axios

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Detect admin login for backend
      const isAdmin = email.includes("admin") ? true : false;

      const response = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
        isAdmin,
      });

      const data = response.data;
      let role;

      // Save token and role to localStorage
      if (data.token) {
        localStorage.setItem("token", data.token);

        if (isAdmin) {
          role = "admin";
        } else {
          role = data.user.role;
        }
        localStorage.setItem("userRole", role);

        // Redirect based on role
        if (role === "admin") navigate("/admin-dashboard");
        else if (role === "student") navigate("/student-dashboard");
        else if (role === "tutor") navigate("/tutor-dashboard");
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
      <Paper sx={{ p: 5, width: 400, textAlign: "center" }} elevation={3}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Login
        </Typography>

        {error && (
          <Typography variant="body2" color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        <Box component="form" onSubmit={handleLogin} sx={{ mt: 3 }}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 3 }}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
