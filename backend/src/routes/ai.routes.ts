
import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware";

import {
  analyzeRiskController,
  lookupSymptomsController,
  generateRecommendationsController,
  saveSymptomAnalysisController,
} from "../controllers/ai.controller";

const router = Router();

// All AI endpoints require authentication
router.use(authenticateToken);

router.post("/risk-analysis", analyzeRiskController);
router.post("/symptoms", lookupSymptomsController);
router.post("/recommendations", generateRecommendationsController);
router.post("/symptoms/save", saveSymptomAnalysisController);

export default router;
