
import { apiRequest } from "./api";

export interface DashboardStats {
  totalPlots: number;
  activeCropCycles: number;
  openRiskAlerts: number;
  monthlyFieldActivities: number;

  riskAlertsBySeverity: {
    highRisk: number;
    watch: number;
    info: number;
  };

  fieldLogsByType: {
    planting: number;
    irrigation: number;
    input: number;
    harvest: number;
  };

  harvestAnalytics: {
    totalHarvestKg: number;

    harvestByCrop: {
      cropName: string;
      totalKg: number;
    }[];

    harvestByPlot: {
      plotId: string;
      plotName: string;
      totalKg: number;
    }[];

    unprocessedHarvestLogs: number;
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await apiRequest("/dashboard/stats");

  return response.data as DashboardStats;
}
