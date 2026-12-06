
"use client";

import { useState, type FormEvent } from "react";
import {
  generateRecommendations,
  type RecommendationResult,
} from "@/services/ai";

export default function RecommendationsPage() {
  const [cropName, setCropName] = useState("");
  const [location, setLocation] = useState("");
  const [season, setSeason] = useState("");
  const [soilType, setSoilType] = useState("");
  const [growthStage, setGrowthStage] = useState("");

  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setResult(null);

    try {
      setLoading(true);

      const data = await generateRecommendations({
        crop_name: cropName.trim(),
        location: location.trim(),
        season,
        ...(soilType ? { soil_type: soilType } : {}),
        ...(growthStage ? { growth_stage: growthStage } : {}),
      });

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate recommendations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-50 text-red-700";
      case "MEDIUM":
        return "bg-amber-50 text-amber-700";
      case "LOW":
        return "bg-green-50 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-green-700">
            FarmPulse / AI Tools
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Agricultural Recommendations
          </h1>

          <p className="mt-3 max-w-2xl text-gray-600">
            Get personalized agricultural recommendations based on your
            crop, location, season, soil type and growth stage.
          </p>
        </div>

        {/* Form */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Farm Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Crop */}
            <div>
              <label
                htmlFor="cropName"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Crop Name *
              </label>

              <input
                id="cropName"
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="Example: Tomato, Wheat, Olive..."
                minLength={2}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Location *
              </label>

              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Example: Kenitra, Morocco"
                minLength={2}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Season */}
            <div>
              <label
                htmlFor="season"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Season *
              </label>

              <select
                id="season"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="">Select season</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
                <option value="Autumn">Autumn</option>
                <option value="Winter">Winter</option>
              </select>
            </div>

            {/* Soil Type */}
            <div>
              <label
                htmlFor="soilType"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Soil Type
              </label>

              <select
                id="soilType"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="">Select soil type (optional)</option>
                <option value="Sandy">Sandy</option>
                <option value="Clay">Clay</option>
                <option value="Loamy">Loamy</option>
                <option value="Silty">Silty</option>
                <option value="Chalky">Chalky</option>
                <option value="Peaty">Peaty</option>
              </select>
            </div>

            {/* Growth Stage */}
            <div>
              <label
                htmlFor="growthStage"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Growth Stage
              </label>

              <select
                id="growthStage"
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="">Select growth stage (optional)</option>
                <option value="Seedling">Seedling</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Fruiting">Fruiting</option>
                <option value="Maturity">Maturity</option>
              </select>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading ? "Generating..." : "Generate Recommendations"}
            </button>
          </form>
        </section>

        {/* Results */}
        {result && (
          <section className="mt-8 space-y-6">

            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Your Agricultural Recommendations
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Crop: {result.crop} · Season: {result.season}
              </p>
            </div>

            {/* Recommendations List */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-semibold text-gray-900">
                Recommended Actions
              </h3>

              {result.recommendations?.length ? (
                <div className="space-y-4">
                  {result.recommendations.map((recommendation, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-gray-200 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h4 className="font-semibold text-gray-900">
                          {recommendation.category}
                        </h4>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(
                            recommendation.priority
                          )}`}
                        >
                          {recommendation.priority} PRIORITY
                        </span>
                      </div>

                      <p className="mt-3 text-sm font-medium text-gray-800">
                        {recommendation.action}
                      </p>

                      <p className="mt-2 text-sm leading-6 text-gray-600">
                        {recommendation.reason}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No recommendations were returned.
                </p>
              )}
            </div>

            {/* General Advice */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                General Advice
              </h3>

              <ul className="space-y-3">
                {result.general_advice?.map((advice, index) => (
                  <li key={index} className="flex gap-3 text-sm text-gray-700">
                    <span className="text-green-600">✓</span>
                    {advice}
                  </li>
                ))}
              </ul>
            </div>

            {/* Cautions */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                Precautions
              </h3>

              <ul className="space-y-3">
                {result.cautions?.map((caution, index) => (
                  <li key={index} className="flex gap-3 text-sm text-gray-700">
                    <span className="text-amber-600">!</span>
                    {caution}
                  </li>
                ))}
              </ul>
            </div>

            {/* Disclaimer */}
            {result.disclaimer && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
                <strong>Important notice:</strong> {result.disclaimer}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}