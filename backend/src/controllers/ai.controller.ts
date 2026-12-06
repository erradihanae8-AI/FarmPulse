
import { Request, Response } from "express";
import {
  analyzeRisk,
  lookupSymptoms,
  generateRecommendations
} from "../services/ai.service";
import { LogType, Prisma } from "../generated/prisma/client";
import { prisma } from "../config/prisma";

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

// Save symptom analysis
export const saveSymptomAnalysisController = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const {
      cropCycleId,
      cropName,
      symptoms,
      growthStage,
      result,
    } = req.body;

    // Validate required fields
    if (
      typeof cropCycleId !== "string" ||
      !cropCycleId.trim() ||
      typeof cropName !== "string" ||
      !cropName.trim() ||
      typeof symptoms !== "string" ||
      !symptoms.trim() ||
      !result ||
      typeof result !== "object" ||
      Array.isArray(result)
    ) {
      return res.status(400).json({
        message: "Missing or invalid symptom analysis information",
      });
    }

    // Verify that the crop cycle belongs to the connected grower
    const cropCycle = await prisma.cropCycle.findFirst({
      where: {
        id: cropCycleId,
        plot: {
          ownerId: req.user.userId,
        },
      },
    });

    if (!cropCycle) {
      return res.status(404).json({
        message: "Crop cycle not found or access denied",
      });
    }

    // Save the field log and analysis together
    const analysis = await prisma.$transaction(async (tx) => {
      const fieldLog = await tx.fieldLog.create({
        data: {
          type: LogType.SYMPTOM,
          description: `Symptom analysis: ${symptoms.trim()}`,
          cropCycleId,
        },
      });

      return tx.symptomAnalysis.create({
        data: {
          cropName: cropName.trim(),
          symptoms: symptoms.trim(),
          growthStage:
            typeof growthStage === "string" && growthStage.trim()
              ? growthStage.trim()
              : null,
          result: result as Prisma.InputJsonValue,
          userId: req.user!.userId,
          cropCycleId,
          fieldLogId: fieldLog.id,
        },
      });
    });

    return res.status(201).json({
      message: "Symptom analysis saved successfully",
      analysis,
    });
  } catch (error) {
    console.error("Save symptom analysis error:", error);

    return res.status(500).json({
      message: "Unable to save symptom analysis",
    });
  }
};

