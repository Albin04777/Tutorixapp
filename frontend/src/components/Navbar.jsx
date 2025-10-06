import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole);
  }, [location]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    setRole(null);
    navigate("/login");
  };

  return (
    <AppBar position="static" color="primary">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{ textDecoration: "none", color: "inherit" }}
        >
          Tutorix
        </Typography>

        <div>
          {/* About button always visible */}
          <Button
            component={Link}
            to="/about"
            color="inherit"
            sx={{
              fontWeight: isActive("/about") ? "bold" : "normal",
              borderBottom: isActive("/about") ? "2px solid white" : "none",
              borderRadius: 0,
              mx: 1,
            }}
          >
            About
          </Button>

          {!role && (
            <>
              <Button
                component={Link}
                to="/signup"
                color="inherit"
                sx={{
                  fontWeight: isActive("/signup") ? "bold" : "normal",
                  borderBottom: isActive("/signup") ? "2px solid white" : "none",
                  borderRadius: 0,
                  mx: 1,
                }}
              >
                Signup
              </Button>
              <Button
                component={Link}
                to="/login"
                color="inherit"
                sx={{
                  fontWeight: isActive("/login") ? "bold" : "normal",
                  borderBottom: isActive("/login") ? "2px solid white" : "none",
                  borderRadius: 0,
                  mx: 1,
                }}
              >
                Login
              </Button>
            </>
          )}

          {(role === "student" || role === "tutor" || role === "admin") && (
            <>
              <Button
                component={Link}
                to={
                  role === "student"
                    ? "/student/dashboard"
                    : role === "tutor"
                    ? "/tutor/dashboard"
                    : "/admin/dashboard"
                }
                color="inherit"
                sx={{
                  fontWeight: isActive(
                    role === "student"
                      ? "/student/dashboard"
                      : role === "tutor"
                      ? "/tutor/dashboard"
                      : "/admin/dashboard"
                  )
                    ? "bold"
                    : "normal",
                  borderBottom: isActive(
                    role === "student"
                      ? "/student/dashboard"
                      : role === "tutor"
                      ? "/tutor/dashboard"
                      : "/admin/dashboard"
                  )
                    ? "2px solid white"
                    : "none",
                  borderRadius: 0,
                  mx: 1,
                }}
              >
                Dashboard
              </Button>

              <Button onClick={handleLogout} color="inherit" sx={{ mx: 1 }}>
                Logout
              </Button>
            </>
          )}
        </div>
      </Toolbar>
    </AppBar>
  );
}
