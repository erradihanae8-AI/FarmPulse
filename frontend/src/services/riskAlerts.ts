
import { apiRequest } from "./api";

// Types
export type RiskLevel = "INFO" | "WATCH" | "HIGH_RISK";

export type AlertStatus =
  | "OPEN"
  | "ACKNOWLEDGED"
  | "RESOLVED";

// Risk Alert interface
export interface RiskAlert {
  id: string;
  title: string;
  message: string;
  level: RiskLevel;
  status: AlertStatus;
  createdAt: string;
  acknowledgedAt: string | null;
  cropCycleId: string;

  cropCycle: {
    cropName: string;
    plot: {
      name: string;
      location: string;
    };
  };
}

// Data required to create an alert
export interface CreateRiskAlertData {
  title: string;
  message: string;
  level: RiskLevel;
  cropCycleId: string;
}

// GET ALL RISK ALERTS
export async function getRiskAlerts(): Promise<RiskAlert[]> {
  const response = await apiRequest("/risk-alerts");

  return response.riskAlerts as RiskAlert[];
}

// GET RISK ALERT BY ID
export async function getRiskAlertById(
  id: string
): Promise<RiskAlert> {
  const response = await apiRequest(`/risk-alerts/${id}`);

  return response.riskAlert as RiskAlert;
}

// CREATE RISK ALERT
export async function createRiskAlert(
  data: CreateRiskAlertData
): Promise<RiskAlert> {
  const response = await apiRequest("/risk-alerts", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return response.riskAlert as RiskAlert;
}

// UPDATE RISK ALERT STATUS
export async function updateRiskAlertStatus(
  id: string,
  status: AlertStatus
): Promise<RiskAlert> {
  const response = await apiRequest(
    `/risk-alerts/${id}/status`,
    {
      method: "PUT",
      body: JSON.stringify({ status }),
    }
  );

  return response.riskAlert as RiskAlert;
}

// DELETE RISK ALERT
export async function deleteRiskAlert(
  id: string
): Promise<void> {
  await apiRequest(`/risk-alerts/${id}`, {
    method: "DELETE",
  });
}
