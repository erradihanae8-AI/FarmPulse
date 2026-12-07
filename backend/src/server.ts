
import express from "express";
import cors from "cors";
import "dotenv/config";
import { prisma } from "./config/prisma";
import authRoutes from "./routes/auth.routes";
import plotRoutes from "./routes/plot.routes";
import cropCycleRoutes from "./routes/cropCycle.routes";
import fieldLogRoutes from "./routes/fieldLog.routes";
import riskAlertRoutes from "./routes/riskAlert.routes";
import weatherRoutes from "./routes/weather.routes";
import riskAnalysisRoutes from "./routes/riskAnalysis.routes";
import aiRoutes from "./routes/ai.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import agronomyRoutes from "./routes/agronomy.routes";
import adminRoutes from "./routes/admin.routes";



const app = express();


app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/plots", plotRoutes);
app.use("/api/crop-cycles", cropCycleRoutes);
app.use("/api/field-logs", fieldLogRoutes);
app.use("/api/risk-alerts", riskAlertRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/risk-analysis", riskAnalysisRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/agronomy", agronomyRoutes);
app.use("/api/admin", adminRoutes);


const PORT = process.env.PORT || 5000;


app.get("/", (req, res) => {
  res.json({
    message: "Welcome to FarmPulse API ",
    status: "success"
  });
});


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