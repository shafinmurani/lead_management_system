import mongoose from "mongoose";

const SOURCE_ENUM = [
  "website",
  "facebook_ads",
  "google_ads",
  "referral",
  "events",
  "other",
];
const STATUS_ENUM = ["new", "contacted", "qualified", "lost", "won"];

const LeadSchema = new mongoose.Schema(
  {
    first_name: { type: String, trim: true },
    last_name: { type: String, trim: true },
    email: { type: String, required: true, unique: true, index: true },
    phone: { type: String, trim: true },
    company: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    source: { type: String, enum: SOURCE_ENUM, required: true },
    status: { type: String, enum: STATUS_ENUM, default: "new" },
    score: { type: Number, min: 0, max: 100, default: 0 },
    lead_value: { type: Number, default: 0 },
    last_activity_at: { type: Date, default: null },
    is_qualified: { type: Boolean, default: false },
  },
  {
    timestamps: true, // createdAt, updatedAt
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_, ret) => {
        ret.id = ret._id;
        // expose snake_case aliases per spec
        ret.created_at = ret.createdAt;
        ret.updated_at = ret.updatedAt;
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
        return ret;
      },
    },
  }
);

export const SOURCE_ENUMS = SOURCE_ENUM;
export const STATUS_ENUMS = STATUS_ENUM;

export default mongoose.model("Lead", LeadSchema);
