import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Lead from "./models/Lead.js";
import bcrypt from "bcrypt";

const firstNames = [
  "Aarav",
  "Vihaan",
  "Isha",
  "Riya",
  "Kabir",
  "Anaya",
  "Dev",
  "Zara",
  "Neel",
  "Maya",
];
const lastNames = [
  "Shah",
  "Patel",
  "Gupta",
  "Mehta",
  "Iyer",
  "Reddy",
  "Khan",
  "Singh",
  "Das",
  "Kapoor",
];
const cities = [
  "Ahmedabad",
  "Mumbai",
  "Delhi",
  "Pune",
  "Hyderabad",
  "Bengaluru",
  "Kolkata",
  "Chennai",
  "Jaipur",
  "Surat",
];
const states = ["GJ", "MH", "DL", "KA", "TS", "WB", "TN", "RJ"];
const sources = [
  "website",
  "facebook_ads",
  "google_ads",
  "referral",
  "events",
  "other",
];
const statuses = ["new", "contacted", "qualified", "lost", "won"];
const companies = [
  "Erino",
  "Acme Corp",
  "Globex",
  "Initech",
  "Umbrella",
  "Soylent",
  "Hooli",
  "Stark",
  "Wayne",
  "Tyrell",
];

const randomPick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

(async () => {
  try {
    await connectDB();

    // Create or upsert test user
    const email = "test@erino.io";
    const password = "Test@1234";
    const hashed = await bcrypt.hash(password, 10);
    await User.findOneAndUpdate(
      { email },
      { email, password: hashed },
      { upsert: true, new: true }
    );

    // Seed 120 leads
    const bulk = [];
    for (let i = 0; i < 120; i++) {
      const fn = randomPick(firstNames);
      const ln = randomPick(lastNames);
      const email = `${fn}.${ln}.${i}@example.com`.toLowerCase();
      bulk.push({
        first_name: fn,
        last_name: ln,
        email,
        phone: `+91${randomInt(7000000000, 9999999999)}`,
        company: randomPick(companies),
        city: randomPick(cities),
        state: randomPick(states),
        source: randomPick(sources),
        status: randomPick(statuses),
        score: randomInt(0, 100),
        lead_value: randomInt(1000, 500000),
        last_activity_at:
          Math.random() > 0.3
            ? new Date(Date.now() - randomInt(0, 60) * 86400000)
            : null,
        is_qualified: Math.random() > 0.5,
      });
    }
    await Lead.deleteMany({});
    await Lead.insertMany(bulk);

    console.log("✅ Seeded: 1 test user + 120 leads");
    console.log("Test user => email: test@erino.io, password: Test@1234");
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
