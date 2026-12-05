
import { prisma } from "../config/prisma";
import { getWeather } from "./weather.service";
import { analyzeRisk } from "./ai.service";

interface AIRiskResult {
  risk_level: "INFO" | "WATCH" | "HIGH_RISK";
  summary: string;
  risk_factors: string[];
  recommendations: string[];
  disclaimer: string;
}

export const analyzeWeatherRisks = async (plotId: string) => {
  // 1. Retrieve plot and active crop cycles
  const plot = await prisma.plot.findUnique({
    where: { id: plotId },
    include: {
      cropCycles: {
        where: { status: "ACTIVE" }
      }
    }
  });

  if (!plot) {
    throw new Error("Plot not found");
  }

  if (plot.latitude === null || plot.longitude === null) {
    throw new Error("Plot coordinates are missing");
  }

  // 2. Retrieve weather data
  const weather = await getWeather(
    plot.latitude,
    plot.longitude
  );

  const temperature = weather.current.temperature_2m;
  const precipitation = weather.current.precipitation;
  const humidity = weather.current.relative_humidity_2m;

  // 3. Existing rule-based risk detection
  const alerts = [];

  if (temperature >= 38) {
    alerts.push({
      title: "High Temperature Warning",
      message: `Temperature is ${temperature}°C. Check crop and soil conditions.`,
      level: "HIGH_RISK" as const
    });
  } else if (temperature >= 32) {
    alerts.push({
      title: "High Temperature Watch",
      message: `Temperature is ${temperature}°C. Monitor crop conditions.`,
      level: "WATCH" as const
    });
  }

  if (precipitation >= 20) {
    alerts.push({
      title: "Heavy Precipitation Warning",
      message: `Current precipitation is ${precipitation} mm. Check drainage and field conditions.`,
      level: "HIGH_RISK" as const
    });
  }

  if (humidity >= 90) {
    alerts.push({
      title: "High Humidity Warning",
      message: `Relative humidity is ${humidity}%. Monitor crop conditions.`,
      level: "WATCH" as const
    });
  }

  const createdAlerts = [];

  // 4. Save rule-based alerts
  for (const cycle of plot.cropCycles) {
    for (const alert of alerts) {
      const existingAlert = await prisma.riskAlert.findFirst({
        where: {
          cropCycleId: cycle.id,
          title: alert.title,
          status: {
            in: ["OPEN", "ACKNOWLEDGED"]
          }
        }
      });

      if (!existingAlert) {
        const newAlert = await prisma.riskAlert.create({
          data: {
            ...alert,
            cropCycleId: cycle.id
          }
        });

        createdAlerts.push(newAlert);
      }
    }
  }

  // 5. AI risk analysis for each active crop cycle
  const aiAnalyses = [];

  for (const cycle of plot.cropCycles) {
    const aiResponse = await analyzeRisk({
      crop_name: cycle.cropName,
      temperature,
      humidity,
      precipitation,
      growth_stage: "Not specified"
    }) as {
      status?: string;
      result?: AIRiskResult;
    };

    const aiResult = aiResponse?.result;

    if (!aiResult) {
      throw new Error("Invalid AI risk analysis response");
    }

    const validLevels = ["INFO", "WATCH", "HIGH_RISK"];

    if (!validLevels.includes(aiResult.risk_level)) {
      throw new Error("Invalid AI risk level");
    }

    // Avoid duplicate AI alerts
    const aiTitle = `${cycle.cropName} AI Risk Assessment`;

    const existingAIAlert = await prisma.riskAlert.findFirst({
      where: {
        cropCycleId: cycle.id,
        title: aiTitle,
        status: {
          in: ["OPEN", "ACKNOWLEDGED"]
        }
      }
    });

    if (!existingAIAlert) {
      const newAIAlert = await prisma.riskAlert.create({
        data: {
          title: aiTitle,
          message: aiResult.summary,
          level: aiResult.risk_level,
          details: JSON.parse(JSON.stringify(aiResult)),
          cropCycleId: cycle.id
        }
      });

      createdAlerts.push(newAIAlert);
    }

    aiAnalyses.push({
      crop: cycle.cropName,
      ...aiResult
    });
  }

  return {
    plot: plot.name,
    weather,
    detectedRisks: alerts.length,
    createdAlerts: createdAlerts.length,
    alerts: createdAlerts,
    aiAnalyses
  };
};
