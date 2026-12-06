
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getFieldLogs,
  createFieldLog,
  updateFieldLog,
  deleteFieldLog,
  type FieldLog,
  type LogType,
} from "@/services/fieldLogs";
import { getCropCycles, type CropCycle } from "@/services/cropCycles";

const logTypes: { value: LogType; label: string }[] = [
  { value: "PLANTING", label: "Planting" },
  { value: "IRRIGATION", label: "Irrigation" },
  { value: "INPUT", label: "Fertilizer / Treatment" },
  { value: "HARVEST", label: "Harvest" },
];

const initialForm = {
  type: "IRRIGATION" as LogType,
  description: "",
  cropCycleId: "",
  date: new Date().toISOString().split("T")[0],
  quantity: "",
  unit: "",
};

export default function FieldLogsPage() {
  const [logs, setLogs] = useState<FieldLog[]>([]);
  const [cropCycles, setCropCycles] = useState<CropCycle[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<"ALL" | LogType>("ALL");
  const [selectedCycle, setSelectedCycle] = useState("ALL");

  // Load field logs and crop cycles
  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [logsData, cyclesData] = await Promise.all([
        getFieldLogs(),
        getCropCycles(),
      ]);

      setLogs(logsData);
      setCropCycles(cyclesData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load field activities."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Search and filter activities
  const filteredLogs = useMemo(() => {
    return logs
      .filter((log) => {
        const matchesType =
          selectedType === "ALL" || log.type === selectedType;

        const matchesCycle =
          selectedCycle === "ALL" ||
          log.cropCycleId === selectedCycle;

        const matchesSearch =
          log.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          log.cropCycle.cropName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          log.cropCycle.plot.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        return matchesType && matchesCycle && matchesSearch;
      })
      // Newest activity first
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }, [logs, selectedType, selectedCycle, searchTerm]);

  // Reset filters
  function resetFilters() {
    setSearchTerm("");
    setSelectedType("ALL");
    setSelectedCycle("ALL");
  }

  // Handle form inputs
  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Select an activity for editing
  function handleEdit(log: FieldLog) {
    setEditingId(log.id);

    setForm({
      type: log.type,
      description: log.description,
      cropCycleId: log.cropCycleId,
      date: log.date.split("T")[0],
      quantity: log.quantity?.toString() ?? "",
      unit: log.unit ?? "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Cancel editing
  function handleCancelEdit() {
    setEditingId(null);
    setForm({ ...initialForm });
    setError("");
    setSuccess("");
  }

  // Create or update an activity
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.cropCycleId) {
      setError("Please select a crop cycle.");
      return;
    }

    if (form.quantity && Number(form.quantity) <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        type: form.type,
        description: form.description.trim(),
        cropCycleId: form.cropCycleId,
        date: form.date,
        quantity: form.quantity ? Number(form.quantity) : null,
        unit: form.unit.trim() || null,
      };

      if (editingId) {
        await updateFieldLog(editingId, payload);
        setSuccess("Field activity updated successfully!");
      } else {
        await createFieldLog(payload);
        setSuccess("Field activity added successfully!");
      }

      setEditingId(null);
      setForm({ ...initialForm });

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save field activity."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete an activity
  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteFieldLog(id);

      setLogs((previous) =>
        previous.filter((log) => log.id !== id)
      );

      if (editingId === id) {
        handleCancelEdit();
      }

      setSuccess("Field activity deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete field activity."
      );
    }
  }

  // Activity type label
  function getTypeLabel(type: LogType) {
    return logTypes.find((item) => item.value === type)?.label ?? type;
  }

  // Activity type color
  function getTypeColor(type: LogType) {
    switch (type) {
      case "PLANTING":
        return "bg-green-100 text-green-700";
      case "IRRIGATION":
        return "bg-blue-100 text-blue-700";
      case "INPUT":
        return "bg-yellow-100 text-yellow-700";
      case "HARVEST":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  // Format date
  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8">
          <p className="text-sm font-medium text-green-700">
            FarmPulse / Farm Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Field Activities
          </h1>

          <p className="mt-2 text-gray-500">
            Track and manage all your agricultural activities.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* Add / Edit Activity Form */}
          <section className="h-fit rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-xl font-semibold text-gray-900">
              {editingId ? "Edit Field Activity" : "Add Field Activity"}
            </h2>

            <p className="mb-6 text-sm text-gray-500">
              {editingId
                ? "Update the information of this activity."
                : "Record a new activity on your farm."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Activity Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Activity Type *
                </label>

                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                >
                  {logTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Crop Cycle */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Crop Cycle *
                </label>

                <select
                  name="cropCycleId"
                  value={form.cropCycleId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                >
                  <option value="">Select a crop cycle</option>

                  {cropCycles.map((cycle) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.cropName} - {cycle.plot.name}
                    </option>
                  ))}
                </select>

                {cropCycles.length === 0 && !loading && (
                  <p className="mt-2 text-xs text-orange-600">
                    No crop cycles found. Create a crop cycle first.
                  </p>
                )}
              </div>

              {/* Activity Date */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Activity Date *
                </label>

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  minLength={3}
                  rows={3}
                  placeholder="Describe the agricultural activity..."
                  className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                />
              </div>

              {/* Quantity and Unit */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Quantity
                  </label>

                  <input
                    type="number"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    min="0.01"
                    step="any"
                    placeholder="e.g. 100"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Unit
                  </label>

                  <input
                    type="text"
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    placeholder="e.g. liters"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={saving || cropCycles.length === 0}
                className="w-full rounded-lg bg-green-700 px-4 py-3 font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Activity"
                    : "+ Add Activity"}
              </button>

              {/* Cancel Button */}
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
            </form>
          </section>

          {/* Activities History */}
          <section className="lg:col-span-2">

            {/* History Header */}
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Activity History
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {filteredLogs.length} of {logs.length} activities displayed
                </p>
              </div>

              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                {loading ? "Loading..." : "Refresh"}
              </button>
            </div>

            {/* Filters */}
            <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900">
                  Search and Filters
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Find activities by description, crop or plot.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                {/* Search */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Search
                  </label>

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search activities..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  />
                </div>

                {/* Type Filter */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Activity Type
                  </label>

                  <select
                    value={selectedType}
                    onChange={(e) =>
                      setSelectedType(e.target.value as "ALL" | LogType)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  >
                    <option value="ALL">All activities</option>

                    {logTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Crop Cycle Filter */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Crop Cycle
                  </label>

                  <select
                    value={selectedCycle}
                    onChange={(e) => setSelectedCycle(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  >
                    <option value="ALL">All crop cycles</option>

                    {cropCycles.map((cycle) => (
                      <option key={cycle.id} value={cycle.id}>
                        {cycle.cropName} - {cycle.plot.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Reset Filters */}
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm font-medium text-green-700 hover:text-green-900"
                >
                  Reset filters
                </button>
              </div>
            </div>

            {/* History Timeline */}
            {loading ? (
              <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">
                Loading field activities...
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                <p className="text-lg font-medium text-gray-700">
                  {logs.length === 0
                    ? "No activities yet"
                    : "No matching activities"}
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  {logs.length === 0
                    ? "Add your first field activity using the form."
                    : "Try changing your search or filters."}
                </p>

                {logs.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 text-sm font-semibold text-green-700 hover:text-green-900"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {filteredLogs.map((log, index) => (
                  <div key={log.id} className="relative flex gap-4">

                    {/* Timeline */}
                    <div className="flex w-5 shrink-0 flex-col items-center">
                      <div
                        className={`mt-6 h-3 w-3 rounded-full ring-4 ring-white ${
                          log.type === "PLANTING"
                            ? "bg-green-600"
                            : log.type === "IRRIGATION"
                              ? "bg-blue-600"
                              : log.type === "INPUT"
                                ? "bg-yellow-500"
                                : "bg-orange-500"
                        }`}
                      />

                      {index !== filteredLogs.length - 1 && (
                        <div className="mt-2 w-px flex-1 bg-gray-200" />
                      )}
                    </div>

                    {/* Activity Card */}
                    <article className="mb-1 min-w-0 flex-1 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                        <div className="min-w-0 flex-1">
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getTypeColor(log.type)}`}
                            >
                              {getTypeLabel(log.type)}
                            </span>

                            <span className="text-xs font-medium text-gray-500">
                              {formatDate(log.date)}
                            </span>
                          </div>

                          <h3 className="break-words font-semibold text-gray-900">
                            {log.description}
                          </h3>

                          <div className="mt-3 space-y-1">
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-700">
                                Crop:
                              </span>{" "}
                              {log.cropCycle.cropName}
                            </p>

                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-700">
                                Plot:
                              </span>{" "}
                              {log.cropCycle.plot.name}
                            </p>
                          </div>

                          {log.quantity !== null && (
                            <p className="mt-3 inline-flex rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                              Quantity: {log.quantity} {log.unit ?? ""}
                            </p>
                          )}
                        </div>

                        {/* Edit and Delete */}
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(log)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(log.id)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>

                      </div>
                    </article>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
