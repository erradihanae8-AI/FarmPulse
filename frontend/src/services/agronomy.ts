
import { apiRequest } from "./api";

export interface AgronomyStats {
  totalFarmers: number;
  totalPlots: number;
  activeCropCycles: number;
  openRiskAlerts: number;
}

export interface AgronomyFieldLog {
  id: string;
  type: string;
  date: string;
  description: string;
  quantity: number | null;
  unit: string | null;
}

export interface AgronomyRiskAlert {
  id: string;
  title: string;
  message: string;
  level: "INFO" | "WATCH" | "HIGH_RISK";
  status: "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
  createdAt: string;
}

export interface SymptomPossibleCause {
  name: string;
  likelihood: string;
  explanation: string;
  distinguishing_signs: string[];
}

export interface SymptomAnalysisResult {
  possible_causes?: SymptomPossibleCause[];
  verification_steps?: string[];
  recommended_actions?: string[];
  disclaimer?: string;
}

export interface AgronomySymptomAnalysis {
  id: string;
  cropName: string;
  symptoms: string;
  growthStage: string | null;
  result: SymptomAnalysisResult;
  createdAt: string;
}

export interface AgronomyCropCycle {
  id: string;
  cropName: string;
  startDate: string;
  endDate: string | null;
  status: "ACTIVE" | "COMPLETED" | "CANCELLED";
  riskAlerts: AgronomyRiskAlert[];
  fieldLogs: AgronomyFieldLog[];
  symptomAnalyses: AgronomySymptomAnalysis[];
}

export interface AgronomyPlot {
  id: string;
  name: string;
  location: string;
  area: number;
  cropCycles: AgronomyCropCycle[];
}

export interface AgronomyFarmer {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  plots: AgronomyPlot[];
}

export interface AgronomyOverview {
  message: string;
  stats: AgronomyStats;
  farmers: AgronomyFarmer[];
}

export async function getAgronomyOverview(): Promise<AgronomyOverview> {
  return apiRequest("/agronomy/overview") as Promise<AgronomyOverview>;
}
