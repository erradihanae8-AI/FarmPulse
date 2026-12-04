
import express from "express";
import cors from "cors";
import "dotenv/config";
import { prisma } from "./config/prisma";
import authRoutes from "./routes/auth.routes";

// Initialize Express application
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// Server port
const PORT = process.env.PORT || 5000;

// Welcome endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to FarmPulse API 🌱",
    status: "success"
  });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "FarmPulse backend is running"
  });
});

app.get("/api/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: "OK",
      message: "Neon database connected successfully"
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed"
    });
  }
});
// Start server
app.listen(PORT, () => {
  console.log(`FarmPulse server running on port ${PORT}`);
});