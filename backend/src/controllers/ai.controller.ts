
import { Request, Response } from "express";
import {
  analyzeRisk,
  lookupSymptoms,
  generateRecommendations
} from "../services/ai.service";

// Analyze agricultural risks
export const analyzeRiskController = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await analyzeRisk(req.body);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Risk analysis error:", error);

    return res.status(502).json({
      message: "Unable to analyze agricultural risks"
    });
  }
};

// Lookup possible causes of symptoms
export const lookupSymptomsController = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await lookupSymptoms(req.body);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Symptom lookup error:", error);

    return res.status(502).json({
      message: "Unable to perform symptom lookup"
    });
  }
};

// Generate agricultural recommendations
export const generateRecommendationsController = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await generateRecommendations(req.body);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Recommendation error:", error);

    return res.status(502).json({
      message: "Unable to generate recommendations"
    });
  }
};
