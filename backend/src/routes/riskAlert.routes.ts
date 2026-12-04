import { Router } from "express";

import {
  getRiskAlerts,
  getRiskAlertById, 
  createRiskAlert,
  updateRiskAlertStatus,
  deleteRiskAlert
} from "../controllers/riskAlert.controller";

import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateToken);

router.get("/", getRiskAlerts);
router.get("/:id", getRiskAlertById);
router.post("/", createRiskAlert);
router.put("/:id/status", updateRiskAlertStatus);
router.delete("/:id", deleteRiskAlert);

export default router;