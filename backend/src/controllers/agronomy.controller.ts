
import { Request, Response } from "express";
import {
  Role,
  AlertStatus,
  CycleStatus,
} from "../generated/prisma/client";

import { prisma } from "../config/prisma";

export const getAgronomyOverview = async (
  req: Request,
  res: Response
) => {
  try {
    // Check user role
    if (
      !req.user ||
      (req.user.role !== Role.ADMIN &&
        req.user.role !== Role.AGRONOMIST)
    ) {
      return res.status(403).json({
        message: "Access denied. Agronomist or Admin role required.",
      });
    }

    const [
      totalFarmers,
      totalPlots,
      activeCropCycles,
      openRiskAlerts,
      farmers,
    ] = await Promise.all([
      // Total growers
      prisma.user.count({
        where: { role: Role.GROWER },
      }),

      // Total plots
      prisma.plot.count(),

      // Active crop cycles
      prisma.cropCycle.count({
        where: { status: CycleStatus.ACTIVE },
      }),

      // Open risk alerts
      prisma.riskAlert.count({
        where: { status: AlertStatus.OPEN },
      }),

      // Growers with their agricultural data
      prisma.user.findMany({
        where: { role: Role.GROWER },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,

          plots: {
            orderBy: { createdAt: "desc" },
            include: {
              cropCycles: {
                orderBy: { startDate: "desc" },
                include: {
                  riskAlerts: {
                    orderBy: { createdAt: "desc" },
                  },

                  fieldLogs: {
                    orderBy: { date: "desc" },
                    take: 5,
                  },

                  // Saved symptom analyses
                  symptomAnalyses: {
                    orderBy: { createdAt: "desc" },
                  },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return res.status(200).json({
      message: "Agronomy overview retrieved successfully",

      stats: {
        totalFarmers,
        totalPlots,
        activeCropCycles,
        openRiskAlerts,
      },

      farmers,
    });
  } catch (error) {
    console.error("Agronomy overview error:", error);

    return res.status(500).json({
      message: "Unable to retrieve agronomy overview",
    });
  }
};
