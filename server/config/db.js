import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

export const connectDB = async () => {
  const uri = process.env.MONGO_CONNECTION_STRING;
  if (!uri) throw new Error("MONGO_URI missing");
  await mongoose.connect(uri, { dbName: "lead_management_system" });
  console.log("MongoDB connected");
};
