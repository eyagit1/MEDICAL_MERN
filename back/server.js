require("dotenv").config(); // first line: loads .env before anything else

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const patientFileRoutes = require("./routes/patientFileRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const reportRoutes = require("./routes/reportRoutes");
const aiRoutes = require("./routes/aiRoutes");
const errorHandler = require("./middlewares/errorMiddleware");

const app = express();
const PORT = process.env.PORT || 5000;

// CORS whitelist: localhost in development, the Vercel URL in production
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Express 5 leaves req.body undefined when no body is sent
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.use("/api/users", userRoutes);
app.use("/api/files", patientFileRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/ai", aiRoutes);

// Health check used by Render
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});
app.use(errorHandler); // always last

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from the environment variables (.env)");
    }
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Clinic API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Server startup error:", err.message);
    process.exit(1);
  }
};

startServer();
