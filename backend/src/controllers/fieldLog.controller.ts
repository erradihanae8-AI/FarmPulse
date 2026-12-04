
import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { LogType } from "../generated/prisma/client";

// CREATE FIELD LOG
export const createFieldLog = async (req: Request, res: Response) => {
  try {
    const {
      type,
      date,
      description,
      quantity,
      unit,
      cropCycleId
    } = req.body;

    // Validate required fields
    const validTypes = ["PLANTING", "IRRIGATION", "INPUT", "HARVEST"];

    if (
      typeof type !== "string" ||
      !validTypes.includes(type) ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof cropCycleId !== "string" ||
      !cropCycleId.trim()
    ) {
      return res.status(400).json({
        message: "Valid type, description and cropCycleId are required"
      });
    }

    // Validate date
    let parsedDate: Date | undefined;

    if (date !== undefined) {
      if (typeof date !== "string" || Number.isNaN(new Date(date).getTime())) {
        return res.status(400).json({
          message: "Invalid date"
        });
      }

      parsedDate = new Date(date);
    }

    // Validate quantity
    if (
      quantity !== undefined &&
      (typeof quantity !== "number" ||
        !Number.isFinite(quantity) ||
        quantity <= 0)
    ) {
      return res.status(400).json({
        message: "Quantity must be a positive number"
      });
    }

    // Validate unit
    if (unit !== undefined && (typeof unit !== "string" || !unit.trim())) {
      return res.status(400).json({
        message: "Invalid unit"
      });
    }

    // Check that the crop cycle belongs to the authenticated grower
    const cropCycle = await prisma.cropCycle.findFirst({
      where: {
        id: cropCycleId,
        plot: {
          ownerId: req.user!.userId
        }
      }
    });

    if (!cropCycle) {
      return res.status(404).json({
        message: "Crop cycle not found"
      });
    }

    // Create field log
    const fieldLog = await prisma.fieldLog.create({
      data: {
        type: type as LogType,
        ...(parsedDate && { date: parsedDate }),
        description: description.trim(),
        ...(quantity !== undefined && { quantity }),
        ...(unit !== undefined && { unit: unit.trim() }),
        cropCycleId
      }
    });

    return res.status(201).json({
      message: "Field log created successfully",
      fieldLog
    });

  } catch (error) {
    console.error("Create field log error:", error);

    return res.status(500).json({
      message: "Internal server error"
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
            ownerId: req.user!.userId
          }
        }
      },
      include: {
        cropCycle: {
          include: {
            plot: true
          }
        }
      },
      orderBy: {
        date: "desc"
      }
    });

    return res.status(200).json({ fieldLogs });

  } catch (error) {
    console.error("Get field logs error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// GET FIELD LOG BY ID
export const getFieldLogById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid field log ID"
      });
    }

    const fieldLog = await prisma.fieldLog.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId
          }
        }
      },
      include: {
        cropCycle: {
          include: {
            plot: true
          }
        }
      }
    });

    if (!fieldLog) {
      return res.status(404).json({
        message: "Field log not found"
      });
    }

    return res.status(200).json({ fieldLog });

  } catch (error) {
    console.error("Get field log error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// UPDATE FIELD LOG
export const updateFieldLog = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid field log ID"
      });
    }

    const { type, date, description, quantity, unit } = req.body;

    if (
      type === undefined &&
      date === undefined &&
      description === undefined &&
      quantity === undefined &&
      unit === undefined
    ) {
      return res.status(400).json({
        message: "At least one field is required"
      });
    }

    const validTypes = ["PLANTING", "IRRIGATION", "INPUT", "HARVEST"];

    if (type !== undefined &&
        (typeof type !== "string" || !validTypes.includes(type))) {
      return res.status(400).json({ message: "Invalid type" });
    }

    if (date !== undefined &&
        (typeof date !== "string" || Number.isNaN(new Date(date).getTime()))) {
      return res.status(400).json({ message: "Invalid date" });
    }

    if (description !== undefined &&
        (typeof description !== "string" || !description.trim())) {
      return res.status(400).json({ message: "Invalid description" });
    }

    if (quantity !== undefined &&
        (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0)) {
      return res.status(400).json({ message: "Invalid quantity" });
    }

    if (unit !== undefined &&
        (typeof unit !== "string" || !unit.trim())) {
      return res.status(400).json({ message: "Invalid unit" });
    }

    const existingLog = await prisma.fieldLog.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId
          }
        }
      }
    });

    if (!existingLog) {
      return res.status(404).json({
        message: "Field log not found"
      });
    }

    const fieldLog = await prisma.fieldLog.update({
      where: { id },
      data: {
        ...(type !== undefined && { type: type as LogType }),
        ...(date !== undefined && { date: new Date(date) }),
        ...(description !== undefined && { description: description.trim() }),
        ...(quantity !== undefined && { quantity }),
        ...(unit !== undefined && { unit: unit.trim() })
      }
    });

    return res.status(200).json({
      message: "Field log updated successfully",
      fieldLog
    });

  } catch (error) {
    console.error("Update field log error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


// DELETE FIELD LOG
export const deleteFieldLog = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid field log ID"
      });
    }

    const existingLog = await prisma.fieldLog.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId
          }
        }
      }
    });

    if (!existingLog) {
      return res.status(404).json({
        message: "Field log not found"
      });
    }

    await prisma.fieldLog.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "Field log deleted successfully"
    });

  } catch (error) {
    console.error("Delete field log error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

