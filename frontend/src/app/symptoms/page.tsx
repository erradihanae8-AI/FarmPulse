
"use client";

import { useState, type FormEvent } from "react";
import {
  lookupSymptoms,
  type SymptomLookupResult,
} from "@/services/ai";

export default function SymptomsPage() {
  const [cropName, setCropName] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [growthStage, setGrowthStage] = useState("");

  const [result, setResult] = useState<SymptomLookupResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setResult(null);

    try {
      setLoading(true);

      const data = await lookupSymptoms({
        crop_name: cropName.trim(),
        symptoms: symptoms.trim(),
        ...(growthStage ? { growth_stage: growthStage } : {}),
      });

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to analyze the symptoms. Please try again."
      );
    } finally {
      setLoading(false);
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
            Symptom Lookup
          </h1>

          <p className="mt-3 max-w-2xl text-gray-600">
            Describe the symptoms observed on your crop. Our AI assistant
            will identify possible causes and suggest preliminary actions.
          </p>
        </div>

        {/* Form */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Crop Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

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

            <div>
              <label
                htmlFor="symptoms"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Observed Symptoms *
              </label>

              <textarea
                id="symptoms"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe what you observe: yellow leaves, brown spots, wilting..."
                minLength={5}
                required
                rows={5}
                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />

              <p className="mt-2 text-xs text-gray-500">
                Provide as many observable details as possible.
              </p>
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
              {loading ? "Analyzing symptoms..." : "Analyze Symptoms"}
            </button>
          </form>
        </section>

        {/* Results */}
        {result && (
          <section className="mt-8 space-y-6">

            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                AI Analysis Results
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Possible explanations based on the information provided.
              </p>
            </div>

            {/* Possible Causes */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-semibold text-gray-900">
                Possible Causes
              </h3>

              {result.possible_causes?.length ? (
                <div className="space-y-4">
                  {result.possible_causes.map((cause, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-gray-200 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold text-gray-900">
                          {cause.name}
                        </h4>

                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                          {cause.likelihood}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-gray-600">
                        {cause.explanation}
                      </p>

                      <h5 className="mt-4 text-sm font-semibold text-gray-800">
                        Signs to verify
                      </h5>

                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-600">
                        {cause.distinguishing_signs?.map((sign, i) => (
                          <li key={i}>{sign}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No possible causes were returned.
                </p>
              )}
            </div>

            {/* Verification Steps */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                Verification Steps
              </h3>

              <ul className="space-y-3">
                {result.verification_steps?.map((step, index) => (
                  <li key={index} className="flex gap-3 text-sm text-gray-700">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended Actions */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                Recommended Actions
              </h3>

              <ul className="space-y-3">
                {result.recommended_actions?.map((action, index) => (
                  <li key={index} className="flex gap-3 text-sm text-gray-700">
                    <span className="text-green-600">✓</span>
                    {action}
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
