
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { Role } from "../generated/prisma/client";
import { prisma } from "../config/prisma";

const getUserId = (req: Request): string | null => {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    return null;
  }

  return id;
};

const isAllowedRole = (role: unknown): role is Role => {
  return role === Role.GROWER || role === Role.AGRONOMIST;
};

const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// GET ALL USERS
export const getUsers = async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            plots: true,
          },
        },
      },
    });

    return res.status(200).json({ users });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({
      message: "Unable to retrieve users",
    });
  }
};

// CREATE USER
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    if (!isAllowedRole(role)) {
      return res.status(400).json({
        message: "Role must be GROWER or AGRONOMIST",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (error) {
    console.error("Create user error:", error);
    return res.status(500).json({
      message: "Unable to create user",
    });
  }
};

// UPDATE USER
export const updateUser = async (req: Request, res: Response) => {
  try {
    const id = getUserId(req);

    if (!id) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const { name, email, role } = req.body;

    if (
      (name !== undefined &&
        (typeof name !== "string" || !name.trim())) ||
      (email !== undefined && typeof email !== "string") ||
      (role !== undefined && !isAllowedRole(role))
    ) {
      return res.status(400).json({
        message: "Invalid user information",
      });
    }

    if (name === undefined && email === undefined && role === undefined) {
      return res.status(400).json({
        message: "Provide at least one field to update",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (existingUser.role === Role.ADMIN) {
      return res.status(403).json({
        message: "Admin accounts cannot be modified through this endpoint",
      });
    }

    const updateData: {
      name?: string;
      email?: string;
      role?: Role;
    } = {};

    if (name !== undefined) {
      updateData.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      if (!isValidEmail(normalizedEmail)) {
        return res.status(400).json({
          message: "Invalid email address",
        });
      }

      updateData.email = normalizedEmail;
    }

    if (role !== undefined) {
      updateData.role = role;
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update user error:", error);
    return res.status(500).json({
      message: "Unable to update user",
    });
  }
};

// ACTIVATE / DEACTIVATE USER
export const updateUserStatus = async (req: Request, res: Response) => {
  try {
    const id = getUserId(req);

    if (!id) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    if (req.user?.userId === id && !isActive) {
      return res.status(400).json({
        message: "You cannot deactivate your own account",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (existingUser.role === Role.ADMIN) {
      return res.status(403).json({
        message: "Admin accounts cannot be deactivated here",
      });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    return res.status(200).json({
      message: isActive
        ? "User activated successfully"
        : "User deactivated successfully",
      user,
    });
  } catch (error) {
    console.error("Update user status error:", error);
    return res.status(500).json({
      message: "Unable to update user status",
    });
  }
};
