import React from "react";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LogoutIcon from "@mui/icons-material/Logout";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function NavBar({ onNew }) {
  const nav = useNavigate();
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      // ignore
    } finally {
      nav("/login");
    }
  };

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        backdropFilter: "blur(6px)",
        background: "rgba(255,255,255,0.6)",
        borderBottom: "1px solid rgba(0,0,0,0.06)",
      }}
    >
      <Toolbar sx={{ display: "flex", gap: 2 }}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Erino Lead Manager
          </Typography>
        </Box>

        <Button
          startIcon={<AddIcon />}
          variant="contained"
          color="primary"
          onClick={onNew}
        >
          New Lead
        </Button>

        <Button
          startIcon={<LogoutIcon />}
          variant="outlined"
          color="inherit"
          onClick={logout}
          sx={{ ml: 1 }}
        >
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
}
