
import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export const getDashboardStats = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const userFilter = {
      cropCycle: {
        plot: {
          ownerId: userId
        }
      }
    };

    const [
      totalPlots,
      activeCropCycles,
      openRiskAlerts,
      fieldActivities,
      plantingLogs,
      irrigationLogs,
      inputLogs,
      harvestLogs
    ] = await Promise.all([

      // Total plots
      prisma.plot.count({
        where: { ownerId: userId }
      }),

      // Active crop cycles
      prisma.cropCycle.count({
        where: {
          status: "ACTIVE",
          plot: { ownerId: userId }
        }
      }),

      // Open risk alerts
      prisma.riskAlert.count({
        where: {
          status: "OPEN",
          cropCycle: {
            plot: { ownerId: userId }
          }
        }
      }),

      // Total field activities
      prisma.fieldLog.count({
        where: userFilter
      }),

      // Planting logs
      prisma.fieldLog.count({
        where: {
          ...userFilter,
          type: "PLANTING"
        }
      }),

      // Irrigation logs
      prisma.fieldLog.count({
        where: {
          ...userFilter,
          type: "IRRIGATION"
        }
      }),

      // Input logs
      prisma.fieldLog.count({
        where: {
          ...userFilter,
          type: "INPUT"
        }
      }),

      // Harvest logs
      prisma.fieldLog.count({
        where: {
          ...userFilter,
          type: "HARVEST"
        }
      })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalPlots,
        activeCropCycles,
        openRiskAlerts,
        fieldActivities,

        fieldLogsByType: {
          planting: plantingLogs,
          irrigation: irrigationLogs,
          input: inputLogs,
          harvest: harvestLogs
        }
      }
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard statistics"
    });
  }
};
