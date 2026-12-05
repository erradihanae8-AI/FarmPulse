
import json
from groq import Groq
from config import Config


def generate_recommendations(data):
    """
    Generate contextual agricultural recommendations using Groq.
    """

    if not Config.GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is not configured")

    client = Groq(api_key=Config.GROQ_API_KEY)

    prompt = f"""
You are an agricultural planning assistant.

Generate contextual recommendations using the following information:

Crop: {data.crop_name}
Location: {data.location}
Season: {data.season}
Soil type: {data.soil_type or "Not specified"}
Growth stage: {data.growth_stage or "Not specified"}

Return ONLY a valid JSON object with this structure:

{{
    "crop": "{data.crop_name}",
    "season": "{data.season}",
    "recommendations": [
        {{
            "category": "Planting, Irrigation, Soil, Fertilization, or Monitoring",
            "action": "Recommended action",
            "reason": "Why this action may be useful",
            "priority": "HIGH, MEDIUM, or LOW"
        }}
    ],
    "general_advice": [
        "Additional practical advice"
    ],
    "cautions": [
        "Important limitations or precautions"
    ],
    "disclaimer": "AI-generated recommendations are preliminary and should be validated with local agronomic expertise."
}}

Rules:
- Provide a maximum of 5 recommendations.
- Consider the crop, season, location, soil and growth stage.
- Do not invent weather conditions or soil measurements.
- Do not prescribe pesticide or chemical treatments without sufficient evidence.
- Do not invent precise fertilizer quantities.
- Explain uncertainty when information is missing.
- Prefer practical and environmentally responsible recommendations.
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "system",
                "content": "You are a cautious agricultural planning assistant. Give contextual recommendations and clearly communicate uncertainty."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.2,
        response_format={"type": "json_object"}
    )

    result = response.choices[0].message.content

    if not result:
        raise ValueError("Empty response from AI model")

    return json.loads(result)
