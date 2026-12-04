
import { Router } from "express";

import { register, login } from "../controllers/auth.controller";

import {
  authenticateToken,
  authorizeRoles
} from "../middlewares/auth.middleware";

import { Role } from "../generated/prisma/client";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected route: authenticated users
router.get("/me", authenticateToken, (req, res) => {
  res.json({
    message: "Authentication successful",
    user: req.user
  });
});

// Admin-only route
router.get(
  "/admin-test",
  authenticateToken,
  authorizeRoles(Role.ADMIN),
  (req, res) => {
    res.json({
      message: "Welcome Admin! Access granted."
    });
  }
);

export default router;
