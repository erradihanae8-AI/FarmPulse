
from pydantic import BaseModel, Field
from typing import Optional


# 1. Weather Risk Analysis
class RiskAnalysisRequest(BaseModel):
    crop_name: str = Field(..., min_length=2)
    temperature: float
    humidity: float = Field(..., ge=0, le=100)
    precipitation: float = Field(..., ge=0)
    growth_stage: Optional[str] = None


# 2. Crop Symptom Lookup
class SymptomLookupRequest(BaseModel):
    crop_name: str = Field(..., min_length=2)
    symptoms: str = Field(..., min_length=5)
    growth_stage: Optional[str] = None


# 3. Agricultural Recommendations
class RecommendationRequest(BaseModel):
    crop_name: str = Field(..., min_length=2)
    location: str = Field(..., min_length=2)
    season: str
    soil_type: Optional[str] = None
    growth_stage: Optional[str] = None
