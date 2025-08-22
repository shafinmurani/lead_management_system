import React, { useState, useEffect } from "react";
import { Stack, TextField, MenuItem, Button, Box } from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const SOURCES = [
  "",
  "website",
  "facebook_ads",
  "google_ads",
  "referral",
  "events",
  "other",
];
const STATUSES = ["", "new", "contacted", "qualified", "lost", "won"];

export default function LeadFilters({ value = {}, onChange }) {
  const [local, setLocal] = useState(value);

  useEffect(() => setLocal(value), [value]);

  const apply = () => onChange(local);
  const reset = () => {
    setLocal({});
    onChange({});
  };

  return (
    <Box sx={{ mb: 2 }}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems="center"
          sx={{
            "& .MuiTextField-root": {
              minWidth: { xs: "100%", md: 160 }, // full width on mobile, 160px on desktop
            },
            "& .MuiButton-root": {
              minWidth: { xs: "100%", md: "auto" }, // buttons stretch on mobile
            },
          }}
        >
          <TextField
            size="small"
            label="Email contains"
            value={local.email_contains || ""}
            onChange={(e) =>
              setLocal({ ...local, email_contains: e.target.value })
            }
          />
          <TextField
            size="small"
            label="Company contains"
            value={local.company_contains || ""}
            onChange={(e) =>
              setLocal({ ...local, company_contains: e.target.value })
            }
          />
          <TextField
            select
            size="small"
            label="Source"
            value={local.source || ""}
            onChange={(e) => setLocal({ ...local, source: e.target.value })}
          >
            {SOURCES.map((s) => (
              <MenuItem key={s} value={s}>
                {s || "Any"}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Status"
            value={local.status || ""}
            onChange={(e) => setLocal({ ...local, status: e.target.value })}
          >
            {STATUSES.map((s) => (
              <MenuItem key={s} value={s}>
                {s || "Any"}
              </MenuItem>
            ))}
          </TextField>

          <DatePicker
            label="Created after"
            value={
              local.created_at_after ? dayjs(local.created_at_after) : null
            }
            onChange={(d) =>
              setLocal({
                ...local,
                created_at_after: d ? d.toISOString() : undefined,
              })
            }
            slotProps={{ textField: { size: "small", fullWidth: true } }}
          />
          <DatePicker
            label="Created before"
            value={
              local.created_at_before ? dayjs(local.created_at_before) : null
            }
            onChange={(d) =>
              setLocal({
                ...local,
                created_at_before: d ? d.toISOString() : undefined,
              })
            }
            slotProps={{ textField: { size: "small", fullWidth: true } }}
          />

          <Box
            sx={{
              display: "flex",
              gap: 1,
              width: { xs: "100%", md: "auto" }, // stretch buttons on mobile
            }}
          >
            <Button fullWidth variant="contained" onClick={apply}>
              Apply
            </Button>
            <Button fullWidth variant="text" onClick={reset}>
              Reset
            </Button>
          </Box>
        </Stack>
      </LocalizationProvider>
    </Box>
  );
}
