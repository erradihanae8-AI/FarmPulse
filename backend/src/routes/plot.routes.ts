
import { Router } from "express";
import {
  createPlot,
  getPlots,
  getPlotById,
  updatePlot,
  deletePlot
} from "../controllers/plot.controller";

import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

// All plot routes require authentication
router.use(authenticateToken);

// Create a plot
router.post("/", createPlot);

// Get all plots
router.get("/", getPlots);

// Get one plot
router.get("/:id", getPlotById);

// Update a plot
router.put("/:id", updatePlot);

// Delete a plot
router.delete("/:id", deletePlot);

export default router;
