
from flask import Blueprint, request, jsonify
from pydantic import ValidationError

from app.schemas.requests import RecommendationRequest
from app.services.recommendation_service import generate_recommendations

recommendation_bp = Blueprint("recommendation", __name__)


@recommendation_bp.route("/generate", methods=["POST"])
def generate_recommendation():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "error": "A valid JSON body is required"
            }), 400

        validated_data = RecommendationRequest.model_validate(data)

        result = generate_recommendations(validated_data)

        return jsonify({
            "status": "success",
            "result": result
        }), 200

    except ValidationError as error:
        return jsonify({
            "error": "Validation failed",
            "details": error.errors()
        }), 400

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    except Exception:
        return jsonify({
            "error": "Recommendation service is temporarily unavailable"
        }), 502
