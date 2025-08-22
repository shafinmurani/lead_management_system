import express from "express";
import Lead, { SOURCE_ENUMS, STATUS_ENUMS } from "../models/Lead.js";
import { authRequired } from "../middleware/auth.js";
import { buildLeadMongoFilter } from "../utils/filters.js";

const router = express.Router();

router.use(authRequired);

// POST /leads → create lead
router.post("/", async (req, res) => {
  try {
    const payload = req.body || {};
    if (payload.source && !SOURCE_ENUMS.includes(payload.source))
      return res.status(400).json({ message: "Invalid source" });
    if (payload.status && !STATUS_ENUMS.includes(payload.status))
      return res.status(400).json({ message: "Invalid status" });

    const lead = await Lead.create(payload);
    return res.status(201).json(lead);
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ message: "Email must be unique" });
    }
    return res.status(400).json({ message: e.message });
  }
});

// GET /leads → list with pagination & filters
router.get("/", async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const filter = buildLeadMongoFilter(req.query);
  // const filter = {};

  const [data, total] = await Promise.all([
    Lead.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean({ virtuals: true }),
    Lead.countDocuments(filter),
  ]);
  console.log(data);
  return res.status(200).json({
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// GET /leads/:id → fetch single lead
router.get("/:id", async (req, res) => {
  const lead = await Lead.findById(req.params.id).lean({ virtuals: true });
  if (!lead) return res.status(404).json({ message: "Lead not found" });
  return res.status(200).json(lead);
});

// PUT /leads/:id → update lead
router.put("/:id", async (req, res) => {
  try {
    const payload = req.body || {};
    if (payload.source && !SOURCE_ENUMS.includes(payload.source))
      return res.status(400).json({ message: "Invalid source" });
    if (payload.status && !STATUS_ENUMS.includes(payload.status))
      return res.status(400).json({ message: "Invalid status" });

    const lead = await Lead.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean({ virtuals: true });

    if (!lead) return res.status(404).json({ message: "Lead not found" });
    return res.status(200).json(lead);
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ message: "Email must be unique" });
    }
    return res.status(400).json({ message: e.message });
  }
});

// DELETE /leads/:id → delete lead
router.delete("/:id", async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id).lean({
    virtuals: true,
  });
  if (!lead) return res.status(404).json({ message: "Lead not found" });
  return res.status(200).json({ message: "Lead deleted" });
});

export default router;
