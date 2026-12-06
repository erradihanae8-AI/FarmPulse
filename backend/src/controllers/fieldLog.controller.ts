
import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { LogType } from "../generated/prisma/client";

const validLogTypes = Object.values(LogType);

// Safely retrieve route ID
const getRouteId = (req: Request): string | null => {
  const id = req.params.id;

  if (typeof id === "string") {
    return id;
  }

  if (Array.isArray(id) && typeof id[0] === "string") {
    return id[0];
  }

  return null;
};

// CREATE FIELD LOG
export const createFieldLog = async (req: Request, res: Response) => {
  try {
    const {
      type,
      date,
      description,
      quantity,
      unit,
      cropCycleId,
    } = req.body;

    // Validate activity type
    if (!validLogTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid activity type.",
      });
    }

    // Validate description
    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Description is required.",
      });
    }

    // Validate crop cycle ID
    if (
      typeof cropCycleId !== "string" ||
      !cropCycleId.trim()
    ) {
      return res.status(400).json({
        message: "Crop cycle ID is required.",
      });
    }

    // Validate date
    if (date !== undefined) {
      if (
        typeof date !== "string" ||
        isNaN(new Date(date).getTime())
      ) {
        return res.status(400).json({
          message: "Invalid date.",
        });
      }
    }

    // Validate quantity
    if (
      quantity !== undefined &&
      quantity !== null &&
      (
        typeof quantity !== "number" ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      )
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive number.",
      });
    }

    // Validate unit
    if (
      unit !== undefined &&
      unit !== null &&
      (
        typeof unit !== "string" ||
        !unit.trim()
      )
    ) {
      return res.status(400).json({
        message: "Unit must be a non-empty string.",
      });
    }

    // Check crop cycle ownership
    const cropCycle = await prisma.cropCycle.findFirst({
      where: {
        id: cropCycleId,
        plot: {
          ownerId: req.user!.userId,
        },
      },
    });

    if (!cropCycle) {
      return res.status(404).json({
        message: "Crop cycle not found.",
      });
    }

    // Create field log
    const fieldLog = await prisma.fieldLog.create({
      data: {
        type: type as LogType,
        description: description.trim(),
        date: date ? new Date(date) : new Date(),
        quantity: quantity ?? null,
        unit: unit?.trim() || null,
        cropCycleId,
      },
      include: {
        cropCycle: {
          include: {
            plot: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Field log created successfully.",
      fieldLog,
    });
  } catch (error) {
    console.error("Create field log error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

// GET ALL FIELD LOGS
export const getFieldLogs = async (req: Request, res: Response) => {
  try {
    const fieldLogs = await prisma.fieldLog.findMany({
      where: {
        cropCycle: {
          plot: {
            ownerId: req.user!.userId,
          },
        },
      },
      include: {
        cropCycle: {
          include: {
            plot: true,
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    });

    return res.status(200).json({
      fieldLogs,
    });
  } catch (error) {
    console.error("Get field logs error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

// GET FIELD LOG BY ID
export const getFieldLogById = async (req: Request, res: Response) => {
  try {
    const id = getRouteId(req);

    if (!id) {
      return res.status(400).json({
        message: "Field log ID is required.",
      });
    }

    const fieldLog = await prisma.fieldLog.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId,
          },
        },
      },
      include: {
        cropCycle: {
          include: {
            plot: true,
          },
        },
      },
    });

    if (!fieldLog) {
      return res.status(404).json({
        message: "Field log not found.",
      });
    }

    return res.status(200).json({
      fieldLog,
    });
  } catch (error) {
    console.error("Get field log by ID error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

// UPDATE FIELD LOG
export const updateFieldLog = async (req: Request, res: Response) => {
  try {
    const id = getRouteId(req);

    const {
      type,
      date,
      description,
      quantity,
      unit,
    } = req.body;

    if (!id) {
      return res.status(400).json({
        message: "Field log ID is required.",
      });
    }

    // Check field log ownership
    const existingLog = await prisma.fieldLog.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId,
          },
        },
      },
    });

    if (!existingLog) {
      return res.status(404).json({
        message: "Field log not found.",
      });
    }

    // Validate activity type
    if (
      type !== undefined &&
      !validLogTypes.includes(type)
    ) {
      return res.status(400).json({
        message: "Invalid activity type.",
      });
    }

    // Validate description
    if (
      description !== undefined &&
      (
        typeof description !== "string" ||
        !description.trim()
      )
    ) {
      return res.status(400).json({
        message: "Description cannot be empty.",
      });
    }

    // Validate date
    if (date !== undefined) {
      if (
        typeof date !== "string" ||
        isNaN(new Date(date).getTime())
      ) {
        return res.status(400).json({
          message: "Invalid date.",
        });
      }
    }

    // Validate quantity
    if (
      quantity !== undefined &&
      quantity !== null &&
      (
        typeof quantity !== "number" ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      )
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive number.",
      });
    }

    // Validate unit
    if (
      unit !== undefined &&
      unit !== null &&
      (
        typeof unit !== "string" ||
        !unit.trim()
      )
    ) {
      return res.status(400).json({
        message: "Unit must be a non-empty string.",
      });
    }

    // Prepare update data
    const updateData: {
      type?: LogType;
      date?: Date;
      description?: string;
      quantity?: number | null;
      unit?: string | null;
    } = {};

    if (type !== undefined) {
      updateData.type = type as LogType;
    }

    if (date !== undefined) {
      updateData.date = new Date(date);
    }

    if (description !== undefined) {
      updateData.description = description.trim();
    }

    if (quantity !== undefined) {
      updateData.quantity = quantity;
    }

    if (unit !== undefined) {
      updateData.unit = unit?.trim() || null;
    }

    // Update field log
    const updatedFieldLog = await prisma.fieldLog.update({
      where: {
        id,
      },
      data: updateData,
      include: {
        cropCycle: {
          include: {
            plot: true,
          },
        },
      },
    });

    return res.status(200).json({
      message: "Field log updated successfully.",
      fieldLog: updatedFieldLog,
    });
  } catch (error) {
    console.error("Update field log error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

// DELETE FIELD LOG
export const deleteFieldLog = async (req: Request, res: Response) => {
  try {
    const id = getRouteId(req);

    if (!id) {
      return res.status(400).json({
        message: "Field log ID is required.",
      });
    }

    // Check field log ownership
    const existingLog = await prisma.fieldLog.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId,
          },
        },
      },
    });

    if (!existingLog) {
      return res.status(404).json({
        message: "Field log not found.",
      });
    }

    await prisma.fieldLog.delete({
      where: {
        id,
      },
    });

    return res.status(200).json({
      message: "Field log deleted successfully.",
    });
  } catch (error) {
    console.error("Delete field log error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};