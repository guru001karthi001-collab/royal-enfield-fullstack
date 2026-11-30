
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes from "./src/routes/authRoutes.js";
import bikeRoutes from "./src/routes/bikeRoutes.js";
import bookingRoutes from "./src/routes/bookingRoutes.js";
import reviewRoutes from "./src/routes/reviewRoutes.js";


import dotenv from "dotenv";
import path from "path";

// Load environment variables first
dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});


const app = express();

app.use(helmet());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
);

// app.use(
//   cors({
//     origin: process.env.CLIENT_URL || "http://localhost:5173",
//   }),
// );


// app.use(
//   cors({
//     origin: [
//       "http://localhost:5173",
//       "http://localhost:5174",
//     ],
//     credentials: true,
//   }),
// );



const allowedOrigins = process.env.CLIENT_URL
  .split(",")
  .map((url) => url.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);


app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/bikes", bikeRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);

app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err.message || "Server error",
  });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`API running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
