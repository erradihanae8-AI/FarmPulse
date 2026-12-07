
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Role } from "../generated/prisma/client";
import { prisma } from "../config/prisma";

// Define JWT payload
interface JwtPayload {
  userId: string;
  role: Role;
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: Role;
      };
    }
  }
}

// Verify JWT token and check user status
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. Token required.",
    });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({
      message: "JWT_SECRET is not configured",
    });
  }

  let decoded: JwtPayload;

  // Verify JWT
  try {
    const payload = jwt.verify(token, secret) as JwtPayload;

    if (
      !payload ||
      typeof payload.userId !== "string" ||
      !payload.userId
    ) {
      return res.status(401).json({
        message: "Invalid token payload",
      });
    }

    decoded = payload;
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  // Check user in database
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "User account not found",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account has been deactivated. Contact the administrator.",
      });
    }

    // Use the current database role
    req.user = {
      userId: user.id,
      role: user.role,
    };

    return next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    return res.status(500).json({
      message: "Unable to verify user account",
    });
  }
};

// Check user role
export const authorizeRoles = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource",
      });
    }

    return next();
  };
};
