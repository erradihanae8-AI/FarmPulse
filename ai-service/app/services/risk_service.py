
import json
from groq import Groq
from config import Config


def analyze_risks(data):
    """
    Analyze agricultural weather conditions using a Groq LLM.
    """

    if not Config.GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is not configured")

    client = Groq(api_key=Config.GROQ_API_KEY)

    prompt = f"""
You are an agricultural risk assessment assistant.

Analyze the following agricultural conditions:

Crop: {data.crop_name}
Temperature: {data.temperature} °C
Humidity: {data.humidity} %
Precipitation: {data.precipitation} mm
Growth stage: {data.growth_stage or "Not specified"}

Identify possible agricultural risks based on these conditions.

Return ONLY a valid JSON object with this structure:
{{
    "risk_level": "INFO, WATCH, or HIGH_RISK",
    "summary": "Short explanation",
    "risk_factors": ["factor 1", "factor 2"],
    "recommendations": ["recommendation 1", "recommendation 2"],
    "disclaimer": "This is an AI-generated preliminary assessment, not certified agronomic advice."
}}

Do not invent observations that were not provided.
Do not claim a disease is confirmed.
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "system",
                "content": "You provide cautious, evidence-based agricultural risk assessments."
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
