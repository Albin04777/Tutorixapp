import { useState, useEffect } from "react";
import { Box, TextField, Button, Typography, Paper, MenuItem } from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Signup() {
  const [role, setRole] = useState("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaSvg, setCaptchaSvg] = useState("");
  const [captchaStored, setCaptchaStored] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ✅ Fetch captcha from backend
  const fetchCaptcha = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/auth/captcha");
      setCaptchaSvg(res.data.data);
      setCaptchaStored(res.data.text);
    } catch (err) {
      console.error("Error fetching captcha:", err);
    }
  };

  useEffect(() => {
    fetchCaptcha();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!captchaInput.trim()) {
      setError("Please enter CAPTCHA.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post("http://localhost:5000/api/auth/signup", {
        name,
        email,
        password,
        role,
        captchaInput,
        captchaStored,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("userRole", response.data.user.role);

      alert("Signup successful!");
      navigate("/login");
    } catch (err) {
      console.error(err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
      fetchCaptcha(); // refresh captcha on error
    } finally {
      setLoading(false);
      setCaptchaInput("");
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
      <Paper sx={{ p: 5, width: "400px", borderRadius: "16px" }} elevation={4}>
        <Typography variant="h5" gutterBottom fontWeight="bold" align="center">
          Signup
        </Typography>

        {error && (
          <Typography variant="body2" color="error" align="center" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <TextField
            select
            fullWidth
            margin="normal"
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <MenuItem value="student">Student</MenuItem>
            <MenuItem value="tutor">Tutor/Coach</MenuItem>
          </TextField>

          {/* ✅ CAPTCHA section */}
          <Box sx={{ mt: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div
              dangerouslySetInnerHTML={{ __html: captchaSvg }}
              style={{
                width: "150px",
                height: "50px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />
            <Button variant="outlined" size="small" onClick={fetchCaptcha}>
              Refresh
            </Button>
          </Box>

          <TextField
            fullWidth
            margin="normal"
            label="Enter CAPTCHA"
            value={captchaInput}
            onChange={(e) => setCaptchaInput(e.target.value)}
            required
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 3, borderRadius: "30px" }}
            disabled={loading}
          >
            {loading ? "Signing up..." : "Signup"}
          </Button>
        </form>
      </Paper>
    </Box>
  );
}