
const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || "http://127.0.0.1:5001";

async function callAIService(
  endpoint: string,
  data: Record<string, unknown>
) {
  const response = await fetch(`${AI_SERVICE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(30000),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error("AI service request failed");
  }

  return result;
}

export function analyzeRisk(data: Record<string, unknown>) {
  return callAIService("/api/risk-analysis/analyze", data);
}

export function lookupSymptoms(data: Record<string, unknown>) {
  return callAIService("/api/symptoms/lookup", data);
}

export function generateRecommendations(data: Record<string, unknown>) {
  return callAIService("/api/recommendations/generate", data);
}
