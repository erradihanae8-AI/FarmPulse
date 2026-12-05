
from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from app.routes.risk_routes import risk_bp
from app.routes.symptom_routes import symptom_bp
from app.routes.recommendation_routes import recommendation_bp

app = Flask(__name__)
CORS(app)
app.register_blueprint(risk_bp, url_prefix="/api/risk-analysis")
app.register_blueprint(
    symptom_bp,
    url_prefix="/api/symptoms"
)
app.register_blueprint(
    recommendation_bp,
    url_prefix="/api/recommendations"
)
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to FarmPulse AI Service",
        "status": "success"
    })

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "OK",
        "service": "FarmPulse AI Service"
    })

if __name__ == "__main__":
    app.run(
        host=Config.HOST,
        port=Config.PORT,
        debug=Config.DEBUG
    )
