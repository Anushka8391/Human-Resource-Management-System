const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");

const { getAllowedOrigins } = require("./config/cors");
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.set("trust proxy", 1);

// Requests from other origins get no CORS headers, so browsers block them.
app.use(cors({ origin: getAllowedOrigins() }));
app.use(helmet());
app.use(express.json({ limit: "200kb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ message: "HRMS API running" });
});

app.get("/", (_req, res) => {
  res.status(200).json({
    message: "HRMS backend is running",
    health: "/api/health",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

module.exports = app;