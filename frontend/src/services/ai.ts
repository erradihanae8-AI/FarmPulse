
import { apiRequest } from "./api";

// -------------------------
// Symptom Lookup
// -------------------------

export interface SymptomLookupInput {
  crop_name: string;
  symptoms: string;
  growth_stage?: string;
}

export interface PossibleCause {
  name: string;
  likelihood: string;
  explanation: string;
  distinguishing_signs: string[];
}

export interface SymptomLookupResult {
  possible_causes: PossibleCause[];
  verification_steps: string[];
  recommended_actions: string[];
  disclaimer: string;
}

// -------------------------
// Recommendations
// -------------------------

export interface RecommendationInput {
  crop_name: string;
  location: string;
  season: string;
  soil_type?: string;
  growth_stage?: string;
}

export interface AgriculturalRecommendation {
  category: string;
  action: string;
  reason: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
}

export interface RecommendationResult {
  crop: string;
  season: string;
  recommendations: AgriculturalRecommendation[];
  general_advice: string[];
  cautions: string[];
  disclaimer: string;
}

// Flask response wrapper
interface AIResponse<T> {
  status: string;
  result: T;
}

// -------------------------
// API functions
// -------------------------

export async function lookupSymptoms(
  input: SymptomLookupInput
): Promise<SymptomLookupResult> {
  const response = (await apiRequest("/ai/symptoms", {
    method: "POST",
    body: JSON.stringify(input),
  })) as AIResponse<SymptomLookupResult>;

  return response.result;
}

export async function generateRecommendations(
  input: RecommendationInput
): Promise<RecommendationResult> {
  const response = (await apiRequest("/ai/recommendations", {
    method: "POST",
    body: JSON.stringify(input),
  })) as AIResponse<RecommendationResult>;

  return response.result;
}
export interface SaveSymptomAnalysisInput {
  cropCycleId: string;
  cropName: string;
  symptoms: string;
  growthStage?: string;
  result: SymptomLookupResult;
}

export async function saveSymptomAnalysis(
  input: SaveSymptomAnalysisInput
) {
  return await apiRequest("/ai/symptoms/save", {
    method: "POST",
    body: JSON.stringify(input),
  });
}