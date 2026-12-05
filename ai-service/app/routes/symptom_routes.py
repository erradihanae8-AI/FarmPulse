
from flask import Blueprint, request, jsonify
from pydantic import ValidationError

from app.schemas.requests import SymptomLookupRequest
from app.services.symptom_service import lookup_symptoms

symptom_bp = Blueprint("symptom", __name__)


@symptom_bp.route("/lookup", methods=["POST"])
def lookup_symptom():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "error": "A valid JSON body is required"
            }), 400

        validated_data = SymptomLookupRequest.model_validate(data)

        result = lookup_symptoms(validated_data)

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
            "error": "Symptom lookup service is temporarily unavailable"
        }), 502
