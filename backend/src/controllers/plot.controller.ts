
import { Request, Response } from "express";
import { prisma } from "../config/prisma";

// CREATE PLOT
export const createPlot = async (req: Request, res: Response) => {
  try {
    const { name, location, area, latitude, longitude } = req.body;

    if (
  typeof latitude !== "number" ||
  typeof longitude !== "number" ||
  latitude < -90 ||
  latitude > 90 ||
  longitude < -180 ||
  longitude > 180
) {
  return res.status(400).json({
    message: "Valid latitude and longitude are required"
  });
}

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof location !== "string" ||
      !location.trim() ||
      typeof area !== "number" ||
      !Number.isFinite(area) ||
      area <= 0
    ) {
      return res.status(400).json({
        message: "Valid name, location and positive area are required"
      });
    }

    const plot = await prisma.plot.create({
  data: {
    name,
    location,
    area,
    latitude,
    longitude,
    ownerId: req.user!.userId
  }
});

    return res.status(201).json({
      message: "Plot created successfully",
      plot
    });
  } catch (error) {
    console.error("Create plot error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// GET ALL PLOTS
export const getPlots = async (req: Request, res: Response) => {
  try {
    const plots = await prisma.plot.findMany({
      where: {
        ownerId: req.user!.userId
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      plots
    });
  } catch (error) {
    console.error("Get plots error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// GET PLOT BY ID
export const getPlotById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    message: "Invalid plot ID"
  });
}

    const plot = await prisma.plot.findFirst({
      where: {
        id,
        ownerId: req.user!.userId
      }
    });

    if (!plot) {
      return res.status(404).json({
        message: "Plot not found"
      });
    }

    return res.status(200).json({
      plot
    });
  } catch (error) {
    console.error("Get plot error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// UPDATE PLOT
export const updatePlot = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    message: "Invalid plot ID"
  });
}
    const { name, location, area } = req.body;

    if (
      (name !== undefined &&
        (typeof name !== "string" || !name.trim())) ||
      (location !== undefined &&
        (typeof location !== "string" || !location.trim())) ||
      (area !== undefined &&
        (typeof area !== "number" ||
          !Number.isFinite(area) ||
          area <= 0))
    ) {
      return res.status(400).json({
        message: "Invalid plot information"
      });
    }

    if (
      name === undefined &&
      location === undefined &&
      area === undefined
    ) {
      return res.status(400).json({
        message: "At least one field is required"
      });
    }

    const existingPlot = await prisma.plot.findFirst({
      where: {
        id,
        ownerId: req.user!.userId
      }
    });

    if (!existingPlot) {
      return res.status(404).json({
        message: "Plot not found"
      });
    }

    const plot = await prisma.plot.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(location !== undefined && { location: location.trim() }),
        ...(area !== undefined && { area })
      }
    });

    return res.status(200).json({
      message: "Plot updated successfully",
      plot
    });
  } catch (error) {
    console.error("Update plot error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// DELETE PLOT
export const deletePlot = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    message: "Invalid plot ID"
  });
}

    const existingPlot = await prisma.plot.findFirst({
      where: {
        id,
        ownerId: req.user!.userId
      }
    });

    if (!existingPlot) {
      return res.status(404).json({
        message: "Plot not found"
      });
    }

    await prisma.plot.delete({
      where: { id }
    });

    return res.status(200).json({
      message: "Plot deleted successfully"
    });
  } catch (error) {
    console.error("Delete plot error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
