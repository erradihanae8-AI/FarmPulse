
from flask import Blueprint, request, jsonify
from pydantic import ValidationError

from app.schemas.requests import RiskAnalysisRequest
from app.services.risk_service import analyze_risks

risk_bp = Blueprint("risk", __name__)


@risk_bp.route("/analyze", methods=["POST"])
def analyze_risk():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "error": "A valid JSON body is required"
            }), 400

        validated_data = RiskAnalysisRequest.model_validate(data)

        result = analyze_risks(validated_data)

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
            "error": "Risk analysis service is temporarily unavailable"
        }), 502
