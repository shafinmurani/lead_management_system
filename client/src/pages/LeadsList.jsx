import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Container,
  Typography,
  IconButton,
  Tooltip,
  Paper,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { DataGrid } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import NavBar from "../components/NavBar";
import LeadFilters from "../components/LeadFilters";
import { formatDateTime } from "../utils/format";

const safeNumber = (v) => {
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  return Number.isNaN(n) ? "" : n.toLocaleString();
};
const safeDate = (v) => {
  if (!v) return "";
  try {
    return formatDateTime(v);
  } catch {
    return "";
  }
};

export default function LeadsList() {
  const nav = useNavigate();
  const [filters, setFilters] = useState({});
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 20,
  });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const page = paginationModel.page + 1;
      const limit = paginationModel.pageSize;
      const params = { page, limit, ...filters };

      const res = await api.get("/leads", { params });

      console.debug("Raw API response sample:", (res.data.data || [])[0]);

      const mapped = (res.data.data || []).map((lead) => ({
        id: lead.id ?? lead._id ?? lead._id?.toString(),

        ...lead,

        value: lead.lead_value ?? lead.value ?? null,
        lastActivityAt: lead.last_activity_at ?? lead.lastActivityAt ?? null,
        createdAt: lead.created_at ?? lead.createdAt ?? null,

        score: lead.score ?? null,
        is_qualified: lead.is_qualified ?? false,
      }));

      console.debug("Mapped lead sample:", mapped[0]);

      setRows(mapped);
      setTotal(res.data.total ?? mapped.length ?? 0);
    } catch (err) {
      if (err?.response?.status === 401) nav("/login");
      else {
        console.error("Failed to fetch leads:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [paginationModel, filters, nav]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const deleteLead = async (id) => {
    if (!confirm("Delete this lead?")) return;
    try {
      await api.delete(`/leads/${id}`);
      fetch();
    } catch (err) {
      alert(err?.response?.data?.message || "Delete failed");
    }
  };

  const columns = useMemo(
    () => [
      { field: "first_name", headerName: "First", minWidth: 120, flex: 1 },
      { field: "last_name", headerName: "Last", minWidth: 120, flex: 1 },
      { field: "email", headerName: "Email", minWidth: 220, flex: 1.5 },
      { field: "phone", headerName: "Phone", minWidth: 140 },
      { field: "company", headerName: "Company", minWidth: 160 },
      { field: "city", headerName: "City", minWidth: 120 },
      { field: "source", headerName: "Source", width: 140 },
      { field: "status", headerName: "Status", width: 120 },
      { field: "score", headerName: "Score", width: 100, type: "number" },

      {
        field: "value",
        headerName: "Value",
        width: 120,
        type: "number",
        renderCell: (params) => {
          return <span>{safeNumber(params.row?.value)}</span>;
        },
      },

      {
        field: "lastActivityAt",
        headerName: "Last activity",
        width: 180,
        renderCell: (params) => (
          <span>{safeDate(params.row?.lastActivityAt)}</span>
        ),
      },

      {
        field: "createdAt",
        headerName: "Created",
        width: 180,
        renderCell: (params) => <span>{safeDate(params.row?.createdAt)}</span>,
      },

      {
        field: "is_qualified",
        headerName: "Qualified",
        width: 120,
        type: "boolean",
      },

      {
        field: "actions",
        headerName: "Actions",
        width: 120,
        sortable: false,
        filterable: false,
        renderCell: (p) => (
          <Box>
            <Tooltip title="Edit">
              <IconButton
                size="small"
                onClick={() => nav(`/leads/${p.row.id}`)}
              >
                <EditIcon fontSize="inherit" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton size="small" onClick={() => deleteLead(p.row.id)}>
                <DeleteIcon fontSize="inherit" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ],
    [nav]
  );

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <NavBar onNew={() => nav("/leads/new")} />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Paper
          sx={{
            p: 3,
            mb: 2,
            borderRadius: 3,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.88), rgba(250,250,255,0.8))",
          }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            Leads
          </Typography>

          <LeadFilters value={filters} onChange={setFilters} />

          <div style={{ height: 650, width: "100%" }}>
            <DataGrid
              getRowId={(r) => r.id || r._id}
              rows={rows}
              columns={columns}
              loading={loading}
              paginationMode="server"
              pageSizeOptions={[20, 50, 100]}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              rowCount={total}
              disableRowSelectionOnClick
            />
          </div>
        </Paper>
      </Container>
    </Box>
  );
}
