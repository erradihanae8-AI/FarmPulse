
import { Request, Response } from "express";
import { getWeather } from "../services/weather.service";
import { prisma } from "../config/prisma";

export const getPlotWeather = async (
  req: Request,
  res: Response
) => {
  try {
    const plotId = req.params.plotId;

if (typeof plotId !== "string") {
  return res.status(400).json({
    message: "Invalid plot ID"
  });
}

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

    // Check geographical coordinates
    if (plot.latitude === null || plot.longitude === null) {
      return res.status(400).json({
        message: "This plot does not have geographical coordinates"
      });
    }

    const weather = await getWeather(
      plot.latitude,
      plot.longitude
    );

    return res.status(200).json({
      message: "Weather retrieved successfully",
      plot: plot.name,
      coordinates: {
        latitude: plot.latitude,
        longitude: plot.longitude
      },
      weather
    });

  } catch (error) {
    console.error("Weather error:", error);

    return res.status(500).json({
      message: "Unable to retrieve weather data"
    });
  }
};
