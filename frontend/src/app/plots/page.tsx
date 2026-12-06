
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Map,
  Wheat,
  ClipboardList,
  AlertTriangle,
  BrainCircuit,
  Plus,
  MapPin,
  Pencil,
  Trash2,
  X,
  Sprout,
  Loader2,
  Search,
} from "lucide-react";

import {
  getPlots,
  createPlot,
  updatePlot,
  deletePlot,
  type Plot,
} from "@/services/plots";

export default function PlotsPage() {
  const [plots, setPlots] = useState<Plot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingPlot, setEditingPlot] = useState<Plot | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    location: "",
    area: "",
    latitude: "",
    longitude: "",
  });

  // Fetch plots
  async function loadPlots() {
    try {
      setLoading(true);
      setError("");

      const data = await getPlots();
      setPlots(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load plots."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlots();
  }, []);

  // Open create form
  function handleAdd() {
    setEditingPlot(null);

    setFormData({
      name: "",
      location: "",
      area: "",
      latitude: "",
      longitude: "",
    });

    setError("");
    setShowForm(true);
  }

  // Open edit form
  function handleEdit(plot: Plot) {
    setEditingPlot(plot);

    setFormData({
      name: plot.name,
      location: plot.location,
      area: String(plot.area),
      latitude: "",
      longitude: "",
    });

    setError("");
    setShowForm(true);
  }

  // Submit form
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const area = Number(formData.area);

    if (!formData.name.trim() || !formData.location.trim()) {
      setError("Please complete the plot name and location.");
      return;
    }

    if (!Number.isFinite(area) || area <= 0) {
      setError("Area must be a positive number.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      location: formData.location.trim(),
      area,
    };

    try {
      setSaving(true);

      if (editingPlot) {
        const updatedPlot = await updatePlot(
          editingPlot.id,
          payload
        );

        setPlots((previous) =>
          previous.map((plot) =>
            plot.id === editingPlot.id ? updatedPlot : plot
          )
        );
      } else {
        const latitude =
          formData.latitude.trim() !== ""
            ? Number(formData.latitude)
            : undefined;

        const longitude =
          formData.longitude.trim() !== ""
            ? Number(formData.longitude)
            : undefined;

        if (
          (latitude !== undefined && !Number.isFinite(latitude)) ||
          (longitude !== undefined && !Number.isFinite(longitude))
        ) {
          setError("GPS coordinates must be valid numbers.");
          return;
        }

        if (
          (latitude === undefined) !==
          (longitude === undefined)
        ) {
          setError("Please provide both GPS coordinates or leave both empty.");
          return;
        }

        const newPlot = await createPlot({
          ...payload,
          latitude,
          longitude,
        });

        setPlots((previous) => [newPlot, ...previous]);
      }

      setShowForm(false);
      setEditingPlot(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete plot
  async function handleDelete(plot: Plot) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${plot.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await deletePlot(plot.id);

      setPlots((previous) =>
        previous.filter((item) => item.id !== plot.id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete this plot."
      );
    }
  }

  const filteredPlots = plots.filter((plot) =>
    `${plot.name} ${plot.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalArea = plots.reduce(
    (total, plot) => total + plot.area,
    0
  );

  return (
    <div className="min-h-screen bg-[#F7F9F6] text-gray-800">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white p-5 md:block">
          <div className="mb-10 flex items-center gap-3">
            <div className="rounded-xl bg-green-700 p-2 text-white">
              <Sprout size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                FarmPulse
              </h1>
              <p className="text-xs text-gray-500">
                Smart Agriculture
              </p>
            </div>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 hover:bg-gray-100"
            >
              <LayoutDashboard size={19} />
              Dashboard
            </Link>

            <Link
              href="/plots"
              className="flex items-center gap-3 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-700"
            >
              <Map size={19} />
              My Plots
            </Link>

            <Link
              href="/crop-cycles"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 hover:bg-gray-100"
            >
              <Wheat size={19} />
              Crop Cycles
            </Link>

            <Link
              href="/field-logs"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 hover:bg-gray-100"
            >
              <ClipboardList size={19} />
              Field Logs
            </Link>

            <Link
              href="/risk-alerts"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 hover:bg-gray-100"
            >
              <AlertTriangle size={19} />
              Risk Alerts
            </Link>

            <Link
              href="/symptom-lookup"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 hover:bg-gray-100"
            >
              <BrainCircuit size={19} />
              Symptom Lookup
            </Link>
          </nav>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 p-5 md:p-8">

          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-1 text-sm text-gray-500">
                Workspace / My Plots
              </p>

              <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">
                My Plots
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Manage and monitor your agricultural plots.
              </p>
            </div>

            <button
              onClick={handleAdd}
              className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-medium text-white shadow-sm transition hover:bg-green-800"
            >
              <Plus size={19} />
              Add New Plot
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span>{error}</span>

              <button
                onClick={() => setError("")}
                aria-label="Close error"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Statistics */}
          <div className="mb-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Total Plots
                </p>
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <Map size={22} />
                </div>
              </div>

              <p className="text-3xl font-bold text-gray-900">
                {loading ? "..." : plots.length}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Registered agricultural plots
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Total Recorded Area
                </p>
                <div className="rounded-xl bg-yellow-50 p-3 text-yellow-700">
                  <Wheat size={22} />
                </div>
              </div>

              <p className="text-3xl font-bold text-gray-900">
                {loading
                  ? "..."
                  : totalArea.toLocaleString("en-US", {
                      maximumFractionDigits: 2,
                    })}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Sum of recorded plot areas (unit as entered)
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
            <Search size={19} className="text-gray-400" />

            <input
              type="text"
              placeholder="Search by plot name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          {/* Plots list */}
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                All Plots
              </h3>

              <span className="text-sm text-gray-500">
                {filteredPlots.length} results
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center rounded-2xl bg-white p-16">
                <Loader2 className="animate-spin text-green-700" size={30} />
              </div>
            ) : filteredPlots.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
                <Map size={40} className="mx-auto mb-4 text-gray-300" />

                <h4 className="font-semibold text-gray-800">
                  {plots.length === 0
                    ? "No plots yet"
                    : "No matching plots"}
                </h4>

                <p className="mt-2 text-sm text-gray-500">
                  {plots.length === 0
                    ? "Start by adding your first agricultural plot."
                    : "Try another search term."}
                </p>

                {plots.length === 0 && (
                  <button
                    onClick={handleAdd}
                    className="mt-5 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800"
                  >
                    Add Your First Plot
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {filteredPlots.map((plot) => (
                  <div
                    key={plot.id}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
                  >
                    <div className="mb-5 flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-green-50 p-3 text-green-700">
                          <Sprout size={24} />
                        </div>

                        <div>
                          <h4 className="font-bold text-gray-900">
                            {plot.name}
                          </h4>

                          <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                            <MapPin size={14} />
                            {plot.location}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-lg bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Plot
                      </span>
                    </div>

                    <div className="mb-5 rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Recorded Area
                      </p>

                      <p className="mt-1 text-2xl font-bold text-gray-900">
                        {plot.area.toLocaleString("en-US")}
                      </p>
                    </div>

                    <div className="mb-5 text-sm text-gray-500">
                      {plot.latitude != null &&
                      plot.longitude != null ? (
                        <p>
                          GPS: {plot.latitude}, {plot.longitude}
                        </p>
                      ) : (
                        <p>GPS coordinates not provided</p>
                      )}
                    </div>

                    <div className="flex gap-3 border-t border-gray-100 pt-4">
                      <button
                        onClick={() => handleEdit(plot)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(plot)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-100 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </main>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {editingPlot ? "Edit Plot" : "Add New Plot"}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Enter your plot information below.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Plot Name
                </label>

                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  placeholder="e.g. North Field"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Location
                </label>

                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: e.target.value,
                    })
                  }
                  placeholder="e.g. Kenitra, Morocco"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Area
                </label>

                <input
                  type="number"
                  required
                  min="0.01"
                  step="any"
                  value={formData.area}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      area: e.target.value,
                    })
                  }
                  placeholder="e.g. 5"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Enter the area using your chosen unit consistently.
                </p>
              </div>

              {!editingPlot && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Latitude (optional)
                    </label>

                    <input
                      type="number"
                      step="any"
                      min="-90"
                      max="90"
                      value={formData.latitude}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          latitude: e.target.value,
                        })
                      }
                      placeholder="e.g. 34.261"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Longitude (optional)
                    </label>

                    <input
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      value={formData.longitude}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          longitude: e.target.value,
                        })
                      }
                      placeholder="e.g. -6.580"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 font-medium text-gray-700 hover:bg-gray-50"
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 py-3 font-medium text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={18} className="animate-spin" />
                  )}

                  {editingPlot ? "Save Changes" : "Create Plot"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
