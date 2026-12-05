
import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { analyzeWeatherRisks } from "../services/riskAnalysis.service";

export const analyzePlotRisks = async (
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

    // Verify plot ownership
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

    // Analyze weather and generate alerts
    const result = await analyzeWeatherRisks(plotId);

    return res.status(200).json({
      message: "Weather risk analysis completed successfully",
      result
    });

  } catch (error) {
    console.error("Risk analysis error:", error);

    if (
      error instanceof Error &&
      error.message === "Plot coordinates are missing"
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Unable to analyze plot risks"
    });
  }
};
