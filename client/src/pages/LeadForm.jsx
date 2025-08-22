import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  FormControlLabel,
  Switch,
  Divider,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import NavBar from "../components/NavBar";

const SOURCES = [
  "website",
  "facebook_ads",
  "google_ads",
  "referral",
  "events",
  "other",
];
const STATUSES = ["new", "contacted", "qualified", "lost", "won"];

const empty = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  company: "",
  city: "",
  state: "",
  source: "website",
  status: "new",
  score: 0,
  lead_value: 0,
  last_activity_at: null,
  is_qualified: false,
};

export default function LeadForm() {
  const nav = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [data, setData] = useState(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const res = await api.get(`/leads/${id}`);
        const payload = { ...empty, ...res.data };
        payload.last_activity_at = payload.last_activity_at
          ? dayjs(payload.last_activity_at)
          : null;
        setData(payload);
      } catch {
        nav("/");
      }
    })();
  }, [id, isEdit, nav]);

  const setField = (k, v) => setData((s) => ({ ...s, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...data,
        last_activity_at: data.last_activity_at
          ? dayjs(data.last_activity_at).toISOString()
          : null,
      };
      if (isEdit) await api.put(`/leads/${id}`, payload);
      else await api.post("/leads", payload);
      nav("/");
    } catch (err) {
      alert(err?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper
          sx={{
            p: 4,
            borderRadius: 3,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(250,250,255,0.9))",
          }}
        >
          <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
            {isEdit ? "Edit Lead" : "Create Lead"}
          </Typography>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box component="form" onSubmit={submit}>
              <Grid container spacing={3}>
                {/* Name */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="First name"
                    value={data.first_name}
                    onChange={(e) => setField("first_name", e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Last name"
                    value={data.last_name}
                    onChange={(e) => setField("last_name", e.target.value)}
                    fullWidth
                  />
                </Grid>

                {/* Contact */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email"
                    type="email"
                    required
                    value={data.email}
                    onChange={(e) => setField("email", e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Phone"
                    value={data.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                    fullWidth
                  />
                </Grid>

                {/* Company / Location */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Company"
                    value={data.company}
                    onChange={(e) => setField("company", e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField
                    label="City"
                    value={data.city}
                    onChange={(e) => setField("city", e.target.value)}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField
                    label="State"
                    value={data.state}
                    onChange={(e) => setField("state", e.target.value)}
                    fullWidth
                  />
                </Grid>

                {/* Source & Status */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    label="Source"
                    value={data.source}
                    onChange={(e) => setField("source", e.target.value)}
                    fullWidth
                  >
                    {SOURCES.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    label="Status"
                    value={data.status}
                    onChange={(e) => setField("status", e.target.value)}
                    fullWidth
                  >
                    {STATUSES.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                {/* Score & Value */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Score"
                    type="number"
                    inputProps={{ min: 0, max: 100 }}
                    value={data.score}
                    onChange={(e) => setField("score", Number(e.target.value))}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Lead value"
                    type="number"
                    value={data.lead_value}
                    onChange={(e) =>
                      setField("lead_value", Number(e.target.value))
                    }
                    fullWidth
                  />
                </Grid>

                {/* Last activity & Qualified */}
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Last activity"
                    value={data.last_activity_at}
                    onChange={(d) => setField("last_activity_at", d)}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                  sm={6}
                  sx={{ display: "flex", alignItems: "center", pl: 2 }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!data.is_qualified}
                        onChange={(e) =>
                          setField("is_qualified", e.target.checked)
                        }
                      />
                    }
                    label="Qualified"
                  />
                </Grid>

                {/* Actions */}
                <Grid
                  item
                  xs={12}
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 2,
                    mt: 2,
                  }}
                >
                  <Button
                    variant="outlined"
                    color="inherit"
                    onClick={() => nav("/")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : isEdit ? "Update" : "Create"}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </LocalizationProvider>
        </Paper>
      </Container>
    </Box>
  );
}
