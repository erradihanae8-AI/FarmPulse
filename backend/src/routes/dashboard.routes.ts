
import { Router } from "express";
import { prisma } from "../config/prisma";
import { authenticateToken } from "../middlewares/auth.middleware";
import {
  Role,
  CycleStatus,
  AlertStatus,
  LogType,
  RiskLevel,
} from "../generated/prisma/client";

const router = Router();

// Convert supported mass units into kilograms
function convertToKg(quantity: number, unit: string): number | null {
  const normalizedUnit = unit.trim().toLowerCase();

  const conversionFactors: Record<string, number> = {
    g: 0.001,
    gram: 0.001,
    grams: 0.001,

    kg: 1,
    kilogram: 1,
    kilograms: 1,

    t: 1000,
    tonne: 1000,
    tonnes: 1000,

    q: 100,
    quintal: 100,
    quintaux: 100,

    lb: 0.45359237,
    lbs: 0.45359237,
    pound: 0.45359237,
    pounds: 0.45359237,
  };

  const factor = conversionFactors[normalizedUnit];

  if (factor === undefined) {
    return null;
  }

  return quantity * factor;
}

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

router.get("/stats", authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const plotWhere =
      req.user.role === Role.ADMIN
        ? {}
        : { ownerId: req.user.userId };

    const plots = await prisma.plot.findMany({
      where: plotWhere,
      select: {
        id: true,
        name: true,
      },
    });

    const plotIds = plots.map((plot) => plot.id);

    const cycles = await prisma.cropCycle.findMany({
      where: {
        plotId: { in: plotIds },
      },
      select: {
        id: true,
        status: true,
      },
    });

    const cycleIds = cycles.map((cycle) => cycle.id);

    const now = new Date();

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const startOfNextMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    );

    const [
      totalPlots,
      openRiskAlerts,
      highRiskAlerts,
      watchAlerts,
      infoAlerts,
      monthlyFieldActivities,
      plantingLogs,
      irrigationLogs,
      inputLogs,
      harvestLogs,
      allHarvestLogs,
    ] = await Promise.all([
      prisma.plot.count({
        where: plotWhere,
      }),

      prisma.riskAlert.count({
        where: {
          cropCycleId: { in: cycleIds },
          status: AlertStatus.OPEN,
        },
      }),

      prisma.riskAlert.count({
        where: {
          cropCycleId: { in: cycleIds },
          status: AlertStatus.OPEN,
          level: RiskLevel.HIGH_RISK,
        },
      }),

      prisma.riskAlert.count({
        where: {
          cropCycleId: { in: cycleIds },
          status: AlertStatus.OPEN,
          level: RiskLevel.WATCH,
        },
      }),

      prisma.riskAlert.count({
        where: {
          cropCycleId: { in: cycleIds },
          status: AlertStatus.OPEN,
          level: RiskLevel.INFO,
        },
      }),

      prisma.fieldLog.count({
        where: {
          cropCycleId: { in: cycleIds },
          date: {
            gte: startOfMonth,
            lt: startOfNextMonth,
          },
        },
      }),

      prisma.fieldLog.count({
        where: {
          cropCycleId: { in: cycleIds },
          type: LogType.PLANTING,
          date: {
            gte: startOfMonth,
            lt: startOfNextMonth,
          },
        },
      }),

      prisma.fieldLog.count({
        where: {
          cropCycleId: { in: cycleIds },
          type: LogType.IRRIGATION,
          date: {
            gte: startOfMonth,
            lt: startOfNextMonth,
          },
        },
      }),

      prisma.fieldLog.count({
        where: {
          cropCycleId: { in: cycleIds },
          type: LogType.INPUT,
          date: {
            gte: startOfMonth,
            lt: startOfNextMonth,
          },
        },
      }),

      prisma.fieldLog.count({
        where: {
          cropCycleId: { in: cycleIds },
          type: LogType.HARVEST,
          date: {
            gte: startOfMonth,
            lt: startOfNextMonth,
          },
        },
      }),

      // Retrieve all harvest logs for yield analytics
      prisma.fieldLog.findMany({
        where: {
          cropCycleId: { in: cycleIds },
          type: LogType.HARVEST,
        },
        select: {
          quantity: true,
          unit: true,
          cropCycle: {
            select: {
              cropName: true,
              plot: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const activeCropCycles = cycles.filter(
      (cycle) => cycle.status === CycleStatus.ACTIVE
    ).length;

    // Harvest analytics
    let totalHarvestKg = 0;
    let unprocessedHarvestLogs = 0;

    const cropTotals = new Map<string, number>();
    const plotTotals = new Map<
      string,
      { plotName: string; totalKg: number }
    >();

    for (const log of allHarvestLogs) {
      if (
        log.quantity === null ||
        log.unit === null ||
        log.quantity < 0
      ) {
        unprocessedHarvestLogs++;
        continue;
      }

      const quantityInKg = convertToKg(log.quantity, log.unit);

      if (quantityInKg === null) {
        unprocessedHarvestLogs++;
        continue;
      }

      totalHarvestKg += quantityInKg;

      const cropName = log.cropCycle.cropName;

      cropTotals.set(
        cropName,
        (cropTotals.get(cropName) || 0) + quantityInKg
      );

      const plotId = log.cropCycle.plot.id;
      const plotName = log.cropCycle.plot.name;

      const existingPlot = plotTotals.get(plotId);

      plotTotals.set(plotId, {
        plotName,
        totalKg: (existingPlot?.totalKg || 0) + quantityInKg,
      });
    }

    const harvestByCrop = Array.from(cropTotals.entries()).map(
      ([cropName, totalKg]) => ({
        cropName,
        totalKg: roundToTwoDecimals(totalKg),
      })
    );

    const harvestByPlot = Array.from(plotTotals.entries()).map(
      ([plotId, data]) => ({
        plotId,
        plotName: data.plotName,
        totalKg: roundToTwoDecimals(data.totalKg),
      })
    );

    return res.status(200).json({
      status: "success",
      data: {
        totalPlots,
        activeCropCycles,
        openRiskAlerts,

        riskAlertsBySeverity: {
          highRisk: highRiskAlerts,
          watch: watchAlerts,
          info: infoAlerts,
        },

        monthlyFieldActivities,

        fieldLogsByType: {
          planting: plantingLogs,
          irrigation: irrigationLogs,
          input: inputLogs,
          harvest: harvestLogs,
        },

        harvestAnalytics: {
          totalHarvestKg: roundToTwoDecimals(totalHarvestKg),
          harvestByCrop,
          harvestByPlot,
          unprocessedHarvestLogs,
        },
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      message: "Unable to retrieve dashboard statistics",
    });
  }
});

export default router;
