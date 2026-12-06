
import { Request, Response } from "express";
import { prisma } from "../config/prisma";

// Valid values
const VALID_LEVELS = ["INFO", "WATCH", "HIGH_RISK"];
const VALID_STATUSES = ["OPEN", "ACKNOWLEDGED", "RESOLVED"];

// GET ALL RISK ALERTS
export const getRiskAlerts = async (req: Request, res: Response) => {
  try {
    const riskAlerts = await prisma.riskAlert.findMany({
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
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      count: riskAlerts.length,
      riskAlerts,
    });
  } catch (error) {
    console.error("Get risk alerts error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET RISK ALERT BY ID
export const getRiskAlertById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid alert ID",
      });
    }

    const riskAlert = await prisma.riskAlert.findFirst({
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

    if (!riskAlert) {
      return res.status(404).json({
        message: "Risk alert not found",
      });
    }

    return res.status(200).json({
      riskAlert,
    });
  } catch (error) {
    console.error("Get risk alert error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// CREATE RISK ALERT
export const createRiskAlert = async (req: Request, res: Response) => {
  try {
    const { title, message, level, cropCycleId } = req.body;

    // Validate required fields
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof message !== "string" ||
      !message.trim() ||
      typeof cropCycleId !== "string" ||
      !cropCycleId.trim() ||
      typeof level !== "string"
    ) {
      return res.status(400).json({
        message: "Title, message, level and cropCycleId are required",
      });
    }

    // Validate risk level
    if (!VALID_LEVELS.includes(level)) {
      return res.status(400).json({
        message: "Invalid risk level",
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
        message: "Crop cycle not found",
      });
    }

    // Create alert
    const riskAlert = await prisma.riskAlert.create({
      data: {
        title: title.trim(),
        message: message.trim(),
        level: level as "INFO" | "WATCH" | "HIGH_RISK",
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
      message: "Risk alert created successfully",
      riskAlert,
    });
  } catch (error) {
    console.error("Create risk alert error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// UPDATE RISK ALERT STATUS
export const updateRiskAlertStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid alert ID",
      });
    }

    // Validate status
    if (
      typeof status !== "string" ||
      !VALID_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid alert status",
      });
    }

    // Check alert ownership
    const existingAlert = await prisma.riskAlert.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId,
          },
        },
      },
    });

    if (!existingAlert) {
      return res.status(404).json({
        message: "Risk alert not found",
      });
    }

    // Update status and acknowledgment date
    const acknowledgedAt =
      status === "ACKNOWLEDGED"
        ? new Date()
        : status === "OPEN"
          ? null
          : existingAlert.acknowledgedAt;

    const riskAlert = await prisma.riskAlert.update({
      where: {
        id,
      },
      data: {
        status: status as "OPEN" | "ACKNOWLEDGED" | "RESOLVED",
        acknowledgedAt,
      },
      include: {
        cropCycle: {
          include: {
            plot: true,
          },
        },
      },
    });

    return res.status(200).json({
      message: "Risk alert status updated successfully",
      riskAlert,
    });
  } catch (error) {
    console.error("Update risk alert error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE RISK ALERT
export const deleteRiskAlert = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid alert ID",
      });
    }

    // Check alert ownership
    const existingAlert = await prisma.riskAlert.findFirst({
      where: {
        id,
        cropCycle: {
          plot: {
            ownerId: req.user!.userId,
          },
        },
      },
    });

    if (!existingAlert) {
      return res.status(404).json({
        message: "Risk alert not found",
      });
    }

    await prisma.riskAlert.delete({
      where: {
        id,
      },
    });

    return res.status(200).json({
      message: "Risk alert deleted successfully",
    });
  } catch (error) {
    console.error("Delete risk alert error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
