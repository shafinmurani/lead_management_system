import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";
import { Box, CircularProgress } from "@mui/material";

export default function ProtectedRoute({ children }) {
  const [authed, setAuthed] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await api.get("/auth/me");
        if (mounted) setAuthed(true);
      } catch {
        if (mounted) setAuthed(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  if (authed === null) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!authed) return <Navigate to="/login" replace />;

  return children;
}
