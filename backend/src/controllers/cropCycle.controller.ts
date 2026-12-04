
import { Request, Response } from "express";
import { prisma } from "../config/prisma";

// CREATE CROP CYCLE
export const createCropCycle = async (req: Request, res: Response) => {
  try {
    const { cropName, startDate, endDate, plotId } = req.body;

    // Validate required fields
    if (
      typeof cropName !== "string" ||
      !cropName.trim() ||
      typeof startDate !== "string" ||
      !startDate.trim() ||
      typeof plotId !== "string" ||
      !plotId.trim()
    ) {
      return res.status(400).json({
        message: "cropName, startDate and plotId are required"
      });
    }

    const parsedStartDate = new Date(startDate);

    if (Number.isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({
        message: "Invalid startDate"
      });
    }

    let parsedEndDate: Date | undefined;

    if (endDate !== undefined && endDate !== null) {
      if (typeof endDate !== "string") {
        return res.status(400).json({
          message: "Invalid endDate"
        });
      }

      parsedEndDate = new Date(endDate);

      if (
        Number.isNaN(parsedEndDate.getTime()) ||
        parsedEndDate < parsedStartDate
      ) {
        return res.status(400).json({
          message: "endDate must be a valid date after startDate"
        });
      }
    }

    // Verify that the plot belongs to the authenticated grower
    const plot = await prisma.plot.findFirst({
      where: {
        id: plotId,
        ownerId: req.user!.userId
      }
    });

    if (!plot) {
      return res.status(404).json({
        message: "Plot not found"
      });
    }

    const cropCycle = await prisma.cropCycle.create({
      data: {
        cropName: cropName.trim(),
        startDate: parsedStartDate,
        ...(parsedEndDate && { endDate: parsedEndDate }),
        plotId
      }
    });

    return res.status(201).json({
      message: "Crop cycle created successfully",
      cropCycle
    });

  } catch (error) {
    console.error("Create crop cycle error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// GET ALL CROP CYCLES
export const getCropCycles = async (req: Request, res: Response) => {
  try {
    const cropCycles = await prisma.cropCycle.findMany({
      where: {
        plot: {
          ownerId: req.user!.userId
        }
      },
      include: {
        plot: true
      },
      orderBy: {
        startDate: "desc"
      }
    });

    return res.status(200).json({ cropCycles });

  } catch (error) {
    console.error("Get crop cycles error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// GET CROP CYCLE BY ID
export const getCropCycleById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid crop cycle ID"
      });
    }

    const cropCycle = await prisma.cropCycle.findFirst({
      where: {
        id,
        plot: {
          ownerId: req.user!.userId
        }
      },
      include: {
        plot: true
      }
    });

    if (!cropCycle) {
      return res.status(404).json({
        message: "Crop cycle not found"
      });
    }

    return res.status(200).json({ cropCycle });

  } catch (error) {
    console.error("Get crop cycle error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// UPDATE CROP CYCLE
export const updateCropCycle = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid crop cycle ID"
      });
    }

    const { cropName, startDate, endDate, status } = req.body;

    if (
      cropName === undefined &&
      startDate === undefined &&
      endDate === undefined &&
      status === undefined
    ) {
      return res.status(400).json({
        message: "At least one field is required"
      });
    }

    if (
      cropName !== undefined &&
      (typeof cropName !== "string" || !cropName.trim())
    ) {
      return res.status(400).json({
        message: "Invalid cropName"
      });
    }

    if (startDate !== undefined && (
      typeof startDate !== "string" ||
      Number.isNaN(new Date(startDate).getTime())
    )) {
      return res.status(400).json({
        message: "Invalid startDate"
      });
    }

    if (endDate !== undefined && endDate !== null && (
      typeof endDate !== "string" ||
      Number.isNaN(new Date(endDate).getTime())
    )) {
      return res.status(400).json({
        message: "Invalid endDate"
      });
    }

    const validStatuses = ["ACTIVE", "COMPLETED", "CANCELLED"];

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status"
      });
    }

    const existingCycle = await prisma.cropCycle.findFirst({
      where: {
        id,
        plot: {
          ownerId: req.user!.userId
        }
      }
    });

    if (!existingCycle) {
      return res.status(404).json({
        message: "Crop cycle not found"
      });
    }

    const parsedStartDate = startDate !== undefined
      ? new Date(startDate)
      : existingCycle.startDate;

    const parsedEndDate = endDate !== undefined
      ? (endDate === null ? null : new Date(endDate))
      : existingCycle.endDate;

    if (parsedEndDate && parsedEndDate < parsedStartDate) {
      return res.status(400).json({
        message: "endDate must be after startDate"
      });
    }

    const cropCycle = await prisma.cropCycle.update({
      where: { id },
      data: {
        ...(cropName !== undefined && { cropName: cropName.trim() }),
        ...(startDate !== undefined && { startDate: parsedStartDate }),
        ...(endDate !== undefined && { endDate: parsedEndDate }),
        ...(status !== undefined && { status })
      }
    });

    return res.status(200).json({
      message: "Crop cycle updated successfully",
      cropCycle
    });

  } catch (error) {
    console.error("Update crop cycle error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// DELETE CROP CYCLE
export const deleteCropCycle = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid crop cycle ID"
      });
    }

    const existingCycle = await prisma.cropCycle.findFirst({
      where: {
        id,
        plot: {
          ownerId: req.user!.userId
        }
      }
    });

    if (!existingCycle) {
      return res.status(404).json({
        message: "Crop cycle not found"
      });
    }

    await prisma.cropCycle.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "Crop cycle deleted successfully"
    });

  } catch (error) {
    console.error("Delete crop cycle error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
