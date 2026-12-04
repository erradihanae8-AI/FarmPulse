import { Router } from "express";

import {
  createCropCycle,
  getCropCycles,
  getCropCycleById,
  updateCropCycle,
  deleteCropCycle
} from "../controllers/cropCycle.controller";

import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticateToken);

router.post("/", createCropCycle);
router.get("/", getCropCycles);
router.get("/:id", getCropCycleById);
router.put("/:id", updateCropCycle);
router.delete("/:id", deleteCropCycle);


export default router;