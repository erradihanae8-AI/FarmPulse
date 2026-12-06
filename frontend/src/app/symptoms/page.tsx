
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  lookupSymptoms,
  saveSymptomAnalysis,
  type SymptomLookupResult,
} from "@/services/ai";
import {
  getCropCycles,
  type CropCycle,
} from "@/services/cropCycles";

export default function SymptomsPage() {
  const [cropCycles, setCropCycles] = useState<CropCycle[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState("");

  const [cropName, setCropName] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [growthStage, setGrowthStage] = useState("");

  const [result, setResult] = useState<SymptomLookupResult | null>(null);

  const [loadingCycles, setLoadingCycles] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  // Load the user's crop cycles
  useEffect(() => {
    const loadCropCycles = async () => {
      try {
        setLoadingCycles(true);

        const data = await getCropCycles();
        setCropCycles(data);

      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load crop cycles."
        );
      } finally {
        setLoadingCycles(false);
      }
    };

    loadCropCycles();
  }, []);

  // Get the selected crop cycle
  const selectedCycle = cropCycles.find(
    (cycle) => cycle.id === selectedCycleId
  );

  // Update crop name when the selected cycle changes
  const handleCycleChange = (cycleId: string) => {
    setSelectedCycleId(cycleId);

    const cycle = cropCycles.find(
      (item) => item.id === cycleId
    );

    setCropName(cycle?.cropName ?? "");

    // A new cycle selection requires a new analysis
    setResult(null);
    setIsSaved(false);
    setSuccess("");
    setSaveError("");
    setError("");
  };

  // Analyze symptoms
  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSaveError("");
    setSuccess("");
    setResult(null);
    setIsSaved(false);

    if (!selectedCycleId || !cropName) {
      setError("Please select a crop cycle first.");
      return;
    }

    try {
      setLoading(true);

      const data = await lookupSymptoms({
        crop_name: cropName.trim(),
        symptoms: symptoms.trim(),
        ...(growthStage
          ? { growth_stage: growthStage }
          : {}),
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

  // Save analysis in the database
  const handleSave = async () => {
    if (!result || !selectedCycle) {
      setSaveError("Please analyze symptoms and select a crop cycle first.");
      return;
    }

    try {
      setSaving(true);
      setSaveError("");
      setSuccess("");

      await saveSymptomAnalysis({
        cropCycleId: selectedCycle.id,
        cropName: selectedCycle.cropName,
        symptoms: symptoms.trim(),
        ...(growthStage
          ? { growthStage }
          : {}),
        result,
      });

      setIsSaved(true);
      setSuccess("Symptom analysis saved successfully!");

    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "Unable to save symptom analysis."
      );
    } finally {
      setSaving(false);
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
            Describe the symptoms observed on your crop.
            Our AI assistant will identify possible causes
            and suggest preliminary actions.
          </p>
        </div>

        {/* Form */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Crop Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Crop Cycle */}
            <div>
              <label
                htmlFor="cropCycle"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Crop Cycle *
              </label>

              <select
                id="cropCycle"
                value={selectedCycleId}
                onChange={(e) => handleCycleChange(e.target.value)}
                required
                disabled={loadingCycles}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:opacity-60"
              >
                <option value="">
                  {loadingCycles
                    ? "Loading crop cycles..."
                    : "Select a crop cycle"}
                </option>

                {cropCycles.map((cycle) => (
                  <option key={cycle.id} value={cycle.id}>
                    {cycle.plot.name} — {cycle.cropName} ({cycle.status})
                  </option>
                ))}
              </select>

              {!loadingCycles && cropCycles.length === 0 && (
                <p className="mt-2 text-sm text-amber-700">
                  No crop cycles found. Please create a crop cycle first.
                </p>
              )}
            </div>

            {/* Crop Name */}
            <div>
              <label
                htmlFor="cropName"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Crop Name
              </label>

              <input
                id="cropName"
                type="text"
                value={cropName}
                readOnly
                placeholder="Select a crop cycle first"
                className="w-full rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-gray-700 outline-none"
              />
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
                onChange={(e) => {
                  setGrowthStage(e.target.value);
                  setResult(null);
                  setIsSaved(false);
                  setSuccess("");
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="">
                  Select growth stage (optional)
                </option>
                <option value="Seedling">Seedling</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Fruiting">Fruiting</option>
                <option value="Maturity">Maturity</option>
              </select>
            </div>

            {/* Symptoms */}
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
                onChange={(e) => {
                  setSymptoms(e.target.value);
                  setResult(null);
                  setIsSaved(false);
                  setSuccess("");
                }}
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
              disabled={
                loading ||
                loadingCycles ||
                cropCycles.length === 0 ||
                !selectedCycleId
              }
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

              {selectedCycle && (
                <p className="mt-2 text-sm text-gray-600">
                  Plot: <strong>{selectedCycle.plot.name}</strong>
                  {" — "}
                  Crop: <strong>{selectedCycle.cropName}</strong>
                </p>
              )}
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
                  <li
                    key={index}
                    className="flex gap-3 text-sm text-gray-700"
                  >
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
                  <li
                    key={index}
                    className="flex gap-3 text-sm text-gray-700"
                  >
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

            {/* Save Analysis */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">
                Save Analysis
              </h3>

              <p className="mt-2 text-sm text-gray-600">
                Save this analysis to the selected crop cycle.
                It will then be available in the Agronomist Workspace.
              </p>

              {saveError && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {saveError}
                </div>
              )}

              {success && (
                <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  {success}
                </div>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || isSaved || !selectedCycle}
                className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : isSaved
                    ? "Analysis Saved"
                    : "Save Analysis"}
              </button>
            </div>

          </section>
        )}
      </div>
    </main>
  );
}
