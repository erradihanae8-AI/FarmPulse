
import json
from groq import Groq
from config import Config


def lookup_symptoms(data):
    """
    Analyze crop symptoms and identify possible causes using Groq.
    """

    if not Config.GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is not configured")

    client = Groq(api_key=Config.GROQ_API_KEY)

    prompt = f"""
You are an agricultural symptom analysis assistant.

Analyze the following crop observations:

Crop: {data.crop_name}
Observed symptoms: {data.symptoms}
Growth stage: {data.growth_stage or "Not specified"}

Identify possible causes of these symptoms.

Return ONLY a valid JSON object with this structure:

{{
    "possible_causes": [
        {{
            "name": "Possible disease, pest, or environmental cause",
            "likelihood": "Possible, not confirmed",
            "explanation": "Why this cause may explain the symptoms",
            "distinguishing_signs": [
                "Sign to check"
            ]
        }}
    ],
    "verification_steps": [
        "Step to verify the observation"
    ],
    "recommended_actions": [
        "Safe preliminary action"
    ],
    "disclaimer": "This is an AI-generated preliminary assessment, not a certified diagnosis. Consult an agronomist for confirmation."
}}

Rules:
- Return a maximum of 3 possible causes.
- Do not claim that a disease or pest is confirmed.
- Do not invent symptoms that were not provided.
- Distinguish possible causes from confirmed diagnoses.
- Prefer safe, non-chemical preliminary actions.
- Recommend professional assessment when symptoms are severe or spreading.
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "system",
                "content": "You are a cautious agricultural assistant. Never present possible causes as confirmed diagnoses."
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
