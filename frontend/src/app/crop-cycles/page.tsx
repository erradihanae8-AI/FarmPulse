
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Map,
  Wheat,
  ClipboardList,
  AlertTriangle,
  BrainCircuit,
  Sprout,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Loader2,
  CalendarDays,
  MapPin,
  CheckCircle2,
  Clock,
  Ban,
} from "lucide-react";

import {
  getCropCycles,
  createCropCycle,
  updateCropCycle,
  deleteCropCycle,
  type CropCycle,
  type CropCycleStatus,
} from "@/services/cropCycles";

import { getPlots, type Plot } from "@/services/plots";

const initialForm = {
  cropName: "",
  startDate: "",
  endDate: "",
  plotId: "",
  status: "ACTIVE" as CropCycleStatus,
};

export default function CropCyclesPage() {
  const [cycles, setCycles] = useState<CropCycle[]>([]);
  const [plots, setPlots] = useState<Plot[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingCycle, setEditingCycle] = useState<CropCycle | null>(null);
  const [formData, setFormData] = useState(initialForm);

  // Load crop cycles and plots
  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [cyclesData, plotsData] = await Promise.all([
        getCropCycles(),
        getPlots(),
      ]);

      setCycles(cyclesData);
      setPlots(plotsData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load crop cycles."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Open creation form
  function handleAdd() {
    setEditingCycle(null);
    setFormData({
      ...initialForm,
      plotId: plots[0]?.id || "",
    });
    setError("");
    setShowForm(true);
  }

  // Open edit form
  function handleEdit(cycle: CropCycle) {
    setEditingCycle(cycle);

    setFormData({
      cropName: cycle.cropName,
      startDate: cycle.startDate.slice(0, 10),
      endDate: cycle.endDate
        ? cycle.endDate.slice(0, 10)
        : "",
      plotId: cycle.plotId,
      status: cycle.status,
    });

    setError("");
    setShowForm(true);
  }

  // Create or update
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (!formData.cropName.trim()) {
      setError("Crop name is required.");
      return;
    }

    if (!formData.startDate) {
      setError("Start date is required.");
      return;
    }

    if (!editingCycle && !formData.plotId) {
      setError("Please select a plot.");
      return;
    }

    if (
      formData.endDate &&
      formData.endDate < formData.startDate
    ) {
      setError("End date cannot be before start date.");
      return;
    }

    try {
      setSaving(true);

      if (editingCycle) {
        const updated = await updateCropCycle(editingCycle.id, {
          cropName: formData.cropName.trim(),
          startDate: formData.startDate,
          endDate: formData.endDate || null,
          status: formData.status,
        });

        setCycles((previous) =>
          previous.map((cycle) =>
            cycle.id === editingCycle.id
              ? {
                  ...cycle,
                  ...updated,
                  plot: cycle.plot,
                }
              : cycle
          )
        );
      } else {
        await createCropCycle({
          cropName: formData.cropName.trim(),
          startDate: formData.startDate,
          endDate: formData.endDate || null,
          plotId: formData.plotId,
        });

        // Reload to get the associated plot information
        const refreshedCycles = await getCropCycles();
        setCycles(refreshedCycles);
      }

      setShowForm(false);
      setEditingCycle(null);
      setFormData(initialForm);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save crop cycle."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete cycle
  async function handleDelete(cycle: CropCycle) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the crop cycle "${cycle.cropName}"? Its associated field logs and risk alerts may also be deleted.`
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteCropCycle(cycle.id);

      setCycles((previous) =>
        previous.filter((item) => item.id !== cycle.id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete this crop cycle."
      );
    }
  }

  // Status labels and styles
  function getStatusLabel(status: CropCycleStatus) {
    switch (status) {
      case "ACTIVE":
        return "Active";
      case "COMPLETED":
        return "Completed";
      case "CANCELLED":
        return "Cancelled";
    }
  }

  function getStatusStyle(status: CropCycleStatus) {
    switch (status) {
      case "ACTIVE":
        return "bg-green-50 text-green-700";
      case "COMPLETED":
        return "bg-blue-50 text-blue-700";
      case "CANCELLED":
        return "bg-red-50 text-red-700";
    }
  }

  function formatDate(date: string | null) {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  // Search and status filtering
  const filteredCycles = useMemo(() => {
    return cycles.filter((cycle) => {
      const matchesSearch = [
        cycle.cropName,
        cycle.plot?.name || "",
        cycle.plot?.location || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        cycle.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [cycles, search, statusFilter]);

  const activeCount = cycles.filter(
    (cycle) => cycle.status === "ACTIVE"
  ).length;

  const completedCount = cycles.filter(
    (cycle) => cycle.status === "COMPLETED"
  ).length;

  const cancelledCount = cycles.filter(
    (cycle) => cycle.status === "CANCELLED"
  ).length;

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
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 hover:bg-gray-100"
            >
              <Map size={19} />
              My Plots
            </Link>

            <Link
              href="/crop-cycles"
              className="flex items-center gap-3 rounded-xl bg-green-50 px-4 py-3 font-semibold text-green-700"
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

        {/* Main */}
        <main className="min-w-0 flex-1 p-5 md:p-8">

          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-1 text-sm text-gray-500">
                Workspace / Crop Cycles
              </p>

              <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">
                Crop Cycles
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Track and manage your crops throughout their growing seasons.
              </p>
            </div>

            <button
              onClick={handleAdd}
              disabled={plots.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-medium text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={19} />
              Add Crop Cycle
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
          <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">Total Cycles</p>
                <Wheat className="text-green-700" size={22} />
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {loading ? "..." : cycles.length}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">Active</p>
                <Clock className="text-green-700" size={22} />
              </div>
              <p className="text-3xl font-bold text-green-700">
                {loading ? "..." : activeCount}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">Completed</p>
                <CheckCircle2 className="text-blue-600" size={22} />
              </div>
              <p className="text-3xl font-bold text-blue-600">
                {loading ? "..." : completedCount}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500">Cancelled</p>
                <Ban className="text-red-600" size={22} />
              </div>
              <p className="text-3xl font-bold text-red-600">
                {loading ? "..." : cancelledCount}
              </p>
            </div>
          </div>

          {/* Search and filters */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
              <Search size={19} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search crop or plot..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Cycles list */}
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                All Crop Cycles
              </h3>

              <span className="text-sm text-gray-500">
                {filteredCycles.length} results
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center rounded-2xl bg-white p-16">
                <Loader2
                  className="animate-spin text-green-700"
                  size={30}
                />
              </div>
            ) : filteredCycles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
                <Wheat
                  size={40}
                  className="mx-auto mb-4 text-gray-300"
                />

                <h4 className="font-semibold text-gray-800">
                  {cycles.length === 0
                    ? "No crop cycles yet"
                    : "No matching crop cycles"}
                </h4>

                <p className="mt-2 text-sm text-gray-500">
                  {cycles.length === 0
                    ? "Create your first crop cycle to start tracking your growing season."
                    : "Try another search term or status filter."}
                </p>

                {cycles.length === 0 && plots.length > 0 && (
                  <button
                    onClick={handleAdd}
                    className="mt-5 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800"
                  >
                    Create First Crop Cycle
                  </button>
                )}

                {plots.length === 0 && (
                  <p className="mt-4 text-sm text-orange-600">
                    You need to create a plot before adding a crop cycle.
                  </p>
                )}
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {filteredCycles.map((cycle) => (
                  <div
                    key={cycle.id}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
                  >
                    <div className="mb-5 flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-green-50 p-3 text-green-700">
                          <Sprout size={25} />
                        </div>

                        <div>
                          <h4 className="font-bold text-gray-900">
                            {cycle.cropName}
                          </h4>

                          <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                            <MapPin size={14} />
                            {cycle.plot?.name || "Unknown plot"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${getStatusStyle(cycle.status)}`}
                      >
                        {getStatusLabel(cycle.status)}
                      </span>
                    </div>

                    <div className="mb-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-gray-50 p-4">
                        <p className="mb-2 flex items-center gap-2 text-xs text-gray-500">
                          <CalendarDays size={14} />
                          Start Date
                        </p>
                        <p className="text-sm font-semibold text-gray-800">
                          {formatDate(cycle.startDate)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-gray-50 p-4">
                        <p className="mb-2 flex items-center gap-2 text-xs text-gray-500">
                          <CalendarDays size={14} />
                          End Date
                        </p>
                        <p className="text-sm font-semibold text-gray-800">
                          {formatDate(cycle.endDate)}
                        </p>
                      </div>
                    </div>

                    <div className="mb-5 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin size={15} />
                      <span>
                        {cycle.plot?.location || "Location unavailable"}
                      </span>
                    </div>

                    <div className="flex gap-3 border-t border-gray-100 pt-4">
                      <button
                        onClick={() => handleEdit(cycle)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(cycle)}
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

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {editingCycle ? "Edit Crop Cycle" : "Create Crop Cycle"}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Enter your crop cycle information.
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
                  Crop Name
                </label>

                <input
                  type="text"
                  required
                  value={formData.cropName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      cropName: e.target.value,
                    })
                  }
                  placeholder="e.g. Tomato, Wheat, Potato"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              {!editingCycle && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Select Plot
                  </label>

                  <select
                    required
                    value={formData.plotId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        plotId: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                  >
                    <option value="">Choose a plot</option>

                    {plots.map((plot) => (
                      <option key={plot.id} value={plot.id}>
                        {plot.name} — {plot.location}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editingCycle && (
                <div className="rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
                  Associated plot:{" "}
                  <span className="font-semibold">
                    {editingCycle.plot?.name || "Unknown plot"}
                  </span>
                  <p className="mt-1 text-xs text-gray-400">
                    The associated plot cannot be changed here.
                  </p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Start Date
                </label>

                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      startDate: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  End Date (optional)
                </label>

                <input
                  type="date"
                  min={formData.startDate || undefined}
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      endDate: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              {editingCycle && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Cycle Status
                  </label>

                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as CropCycleStatus,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-green-600"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-gray-200 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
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

                  {editingCycle ? "Save Changes" : "Create Cycle"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
