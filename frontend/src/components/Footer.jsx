import { Box, Grid, Typography, Link as MuiLink } from "@mui/material";

export default function Footer() {
  return (
    <Box component="footer" sx={{ backgroundColor: "black", color: "white", p: 5, mt: "auto" }}>
      <Grid container spacing={5}>
        {/* Logo & About */}
        <Grid item xs={12} md={3}>
          <Typography variant="h6" gutterBottom>
            📘 Tutorix
          </Typography>
          <Typography variant="body2" color="gray">
            Connecting students with expert tutors for personalized learning experiences.
          </Typography>
        </Grid>

        {/* Quick Links */}
        <Grid item xs={12} md={3}>
          <Typography variant="subtitle1" gutterBottom>
            Quick Links
          </Typography>
          <Box>
            <MuiLink href="/tutors" color="gray" underline="hover" display="block">
              Find Tutors
            </MuiLink>
            <MuiLink href="/become-tutor" color="gray" underline="hover" display="block">
              Become a Tutor
            </MuiLink>
            <MuiLink href="/pricing" color="gray" underline="hover" display="block">
              Pricing
            </MuiLink>
            <MuiLink href="/faq" color="gray" underline="hover" display="block">
              FAQ
            </MuiLink>
          </Box>
        </Grid>

        {/* Support */}
        <Grid item xs={12} md={3}>
          <Typography variant="subtitle1" gutterBottom>
            Support
          </Typography>
          <Box>
            <MuiLink href="/help" color="gray" underline="hover" display="block">
              Help Center
            </MuiLink>
            <MuiLink href="/contact" color="gray" underline="hover" display="block">
              Contact Us
            </MuiLink>
            <MuiLink href="/privacy" color="gray" underline="hover" display="block">
              Privacy Policy
            </MuiLink>
            <MuiLink href="/terms" color="gray" underline="hover" display="block">
              Terms of Service
            </MuiLink>
          </Box>
        </Grid>

        {/* Contact Info */}
        <Grid item xs={12} md={3}>
          <Typography variant="subtitle1" gutterBottom>
            Contact Info
          </Typography>
          <Typography color="gray">Email: support@tutorix.com</Typography>
          <Typography color="gray">Phone: +1 (555) 123-4567</Typography>
          <Typography color="gray">Available 24/7</Typography>
        </Grid>
      </Grid>

      <Box textAlign="center" mt={5} borderTop="1px solid gray" pt={2}>
        <Typography variant="body2" color="gray">
          © {new Date().getFullYear()} Tutorix. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
}
