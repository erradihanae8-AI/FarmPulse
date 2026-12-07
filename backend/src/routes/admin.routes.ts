
import { Router } from "express";
import { Role } from "../generated/prisma/client";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/auth.middleware";

import {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
} from "../controllers/admin.controller";

const router = Router();

// All admin routes require ADMIN authentication
router.use(authenticateToken, authorizeRoles(Role.ADMIN));

router.get("/users", getUsers);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.patch("/users/:id/status", updateUserStatus);

export default router;
