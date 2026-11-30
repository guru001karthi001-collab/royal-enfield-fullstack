import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../src/models/User.js";
dotenv.config();

if (
  !process.env.MONGO_URI ||
  !process.env.ADMIN_EMAIL ||
  !process.env.ADMIN_PASSWORD ||
  !process.env.JWT_SECRET
) {
  console.error(
    "Set MONGO_URI, JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD in .env",
  );
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
const existing = await User.findOne({ email });
if (existing) {
  existing.role = "admin";
  await existing.save();
  console.log("Existing user promoted to admin:", email);
} else {
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  await User.create({
    name: process.env.ADMIN_NAME || "Project Admin",
    email,
    password,
    role: "admin",
  });
  console.log("Admin created:", email);
}
await mongoose.disconnect();
