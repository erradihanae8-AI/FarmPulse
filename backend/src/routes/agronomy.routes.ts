
import { Router } from "express";
import { getAgronomyOverview } from "../controllers/agronomy.controller";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";
import { Role } from "../generated/prisma/client";

const router = Router();

router.use(authenticateToken);

router.get(
  "/overview",
  authorizeRoles(Role.ADMIN, Role.AGRONOMIST),
  getAgronomyOverview
);

export default router;
