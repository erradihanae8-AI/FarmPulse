
import { prisma } from "../config/prisma";
import { getWeather } from "./weather.service";

export const analyzeWeatherRisks = async (plotId: string) => {
  // 1. Find the plot and its active crop cycles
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

  // 2. Retrieve current weather
  const weather = await getWeather(
    plot.latitude,
    plot.longitude
  );

  const alerts = [];

  const temperature = weather.current.temperature_2m;
  const precipitation = weather.current.precipitation;
  const humidity = weather.current.relative_humidity_2m;

  // 3. Example demonstration rules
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

  // 4. Save alerts for active crop cycles
  const createdAlerts = [];

  for (const cycle of plot.cropCycles) {
    for (const alert of alerts) {

      // Avoid duplicate open alerts with the same title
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

  return {
    plot: plot.name,
    weather,
    detectedRisks: alerts.length,
    createdAlerts: createdAlerts.length,
    alerts: createdAlerts
  };
};
