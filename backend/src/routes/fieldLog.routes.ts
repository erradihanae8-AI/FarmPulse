
import { Router } from "express";
import {
  createFieldLog,
  getFieldLogs,
  getFieldLogById,
  updateFieldLog,
  deleteFieldLog
} from "../controllers/fieldLog.controller";
import { authenticateToken } from "../middlewares/auth.middleware";

const router = Router();


router.use(authenticateToken);

router.post("/", createFieldLog);

router.get("/", getFieldLogs);
router.get("/:id", getFieldLogById);
router.put("/:id", updateFieldLog);
router.delete("/:id", deleteFieldLog);

export default router;
