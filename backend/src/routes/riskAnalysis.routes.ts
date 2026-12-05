import { Router } from "express";
import { analyzePlotRisks } from "../controllers/riskAnalysis.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateToken);

router.post("/:plotId/analyze", analyzePlotRisks);

export default router;