
import { Router } from "express";

import {
  getRiskAlerts,
  getRiskAlertById,
  createRiskAlert,
  updateRiskAlertStatus,
  deleteRiskAlert,
} from "../controllers/riskAlert.controller";

import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

// Protect all risk alert routes
router.use(authenticateToken);

// GET all risk alerts
router.get("/", getRiskAlerts);

// GET one risk alert by ID
router.get("/:id", getRiskAlertById);

// CREATE a risk alert
router.post("/", createRiskAlert);

// UPDATE risk alert status
router.put("/:id/status", updateRiskAlertStatus);

// DELETE a risk alert
router.delete("/:id", deleteRiskAlert);

export default router;
