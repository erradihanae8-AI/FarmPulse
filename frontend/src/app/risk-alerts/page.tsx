
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getRiskAlerts,
  createRiskAlert,
  updateRiskAlertStatus,
  deleteRiskAlert,
  type RiskAlert,
  type RiskLevel,
  type AlertStatus,
} from "@/services/riskAlerts";

import {
  getCropCycles,
  type CropCycle,
} from "@/services/cropCycles";

export default function RiskAlertsPage() {
  const [riskAlerts, setRiskAlerts] = useState<RiskAlert[]>([]);
  const [cropCycles, setCropCycles] = useState<CropCycle[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form fields
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [level, setLevel] = useState<RiskLevel>("WATCH");
  const [cropCycleId, setCropCycleId] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadData = useCallback(async () => {
    try {
      setError("");

      const [alertsData, cyclesData] = await Promise.all([
        getRiskAlerts(),
        getCropCycles(),
      ]);

      setRiskAlerts(alertsData);
      setCropCycles(cyclesData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load risk alerts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filter and sort alerts
  const filteredAlerts = useMemo(() => {
    return [...riskAlerts]
      .filter((alert) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
          alert.title.toLowerCase().includes(searchText) ||
          alert.message.toLowerCase().includes(searchText) ||
          alert.cropCycle.cropName.toLowerCase().includes(searchText) ||
          alert.cropCycle.plot.name.toLowerCase().includes(searchText);

        const matchesLevel =
          levelFilter === "ALL" || alert.level === levelFilter;

        const matchesStatus =
          statusFilter === "ALL" || alert.status === statusFilter;

        return matchesSearch && matchesLevel && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [riskAlerts, search, levelFilter, statusFilter]);

  // Statistics
  const openCount = riskAlerts.filter(
    (alert) => alert.status === "OPEN"
  ).length;

  const highRiskCount = riskAlerts.filter(
    (alert) => alert.level === "HIGH_RISK" && alert.status !== "RESOLVED"
  ).length;

  const resolvedCount = riskAlerts.filter(
    (alert) => alert.status === "RESOLVED"
  ).length;

  // Create a new risk alert
  const handleCreateAlert = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!title.trim() || !message.trim() || !cropCycleId) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const newAlert = await createRiskAlert({
        title: title.trim(),
        message: message.trim(),
        level,
        cropCycleId,
      });

      setRiskAlerts((previous) => [newAlert, ...previous]);

      setTitle("");
      setMessage("");
      setLevel("WATCH");
      setCropCycleId("");

      setSuccess("Risk alert created successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create the risk alert."
      );
    } finally {
      setSaving(false);
    }
  };

  // Update alert status
  const handleStatusChange = async (
    id: string,
    newStatus: AlertStatus
  ) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const updatedAlert = await updateRiskAlertStatus(id, newStatus);

      setRiskAlerts((previous) =>
        previous.map((alert) =>
          alert.id === id ? updatedAlert : alert
        )
      );

      setSuccess("Alert status updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update alert status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete alert
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this alert?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteRiskAlert(id);

      setRiskAlerts((previous) =>
        previous.filter((alert) => alert.id !== id)
      );

      setSuccess("Risk alert deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete the risk alert."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Badge styles
  const getLevelStyle = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case "HIGH_RISK":
        return "bg-red-100 text-red-700 border-red-200";
      case "WATCH":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "INFO":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusStyle = (status: AlertStatus) => {
    switch (status) {
      case "OPEN":
        return "bg-red-50 text-red-700 border-red-200";
      case "ACKNOWLEDGED":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "RESOLVED":
        return "bg-green-50 text-green-700 border-green-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Risk Alerts
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Monitor and manage agricultural risks across your crop cycles.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Open Alerts
            </p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {openCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Active High Risks
            </p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              {highRiskCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Resolved Alerts
            </p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {resolvedCount}
            </p>
          </div>

        </div>

        {/* Create Alert Form */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">
              Create Risk Alert
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Report a new agricultural risk for one of your crop cycles.
            </p>
          </div>

          {cropCycles.length === 0 && !loading && (
            <div className="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
              You need to create a crop cycle before adding a risk alert.
            </div>
          )}

          <form onSubmit={handleCreateAlert} className="space-y-4">

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {/* Title */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Alert Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Example: High temperature risk"
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              {/* Risk Level */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Risk Level *
                </label>
                <select
                  value={level}
                  onChange={(e) =>
                    setLevel(e.target.value as RiskLevel)
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                >
                  <option value="INFO">Info</option>
                  <option value="WATCH">Watch</option>
                  <option value="HIGH_RISK">High Risk</option>
                </select>
              </div>

              {/* Crop Cycle */}
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Crop Cycle *
                </label>
                <select
                  value={cropCycleId}
                  onChange={(e) => setCropCycleId(e.target.value)}
                  required
                  disabled={cropCycles.length === 0}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100"
                >
                  <option value="">Select a crop cycle</option>
                  {cropCycles.map((cycle) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.cropName} — {cycle.plot.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Description *
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe the agricultural risk..."
                  rows={4}
                  required
                  className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || cropCycles.length === 0}
                className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Creating..." : "+ Create Alert"}
              </button>
            </div>

          </form>
        </div>

        {/* Alerts List */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">
              Risk Alerts History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search, filter and manage your agricultural alerts.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alerts..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="INFO">Info</option>
              <option value="WATCH">Watch</option>
              <option value="HIGH_RISK">High Risk</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="ACKNOWLEDGED">Acknowledged</option>
              <option value="RESOLVED">Resolved</option>
            </select>

          </div>

          {/* Loading */}
          {loading && (
            <div className="py-12 text-center text-sm text-gray-500">
              Loading risk alerts...
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredAlerts.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center">
              <p className="text-3xl">⚠️</p>
              <h3 className="mt-3 font-semibold text-gray-800">
                No risk alerts found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters, or create a new alert.
              </p>
            </div>
          )}

          {/* Alert Cards */}
          {!loading && filteredAlerts.length > 0 && (
            <div className="space-y-4">

              {filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl border border-gray-200 p-4 transition hover:shadow-sm sm:p-5"
                >

                  <div className="flex flex-col gap-4">

                    {/* Alert Header */}
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">

                      <div className="min-w-0 flex-1">

                        <div className="mb-2 flex flex-wrap items-center gap-2">

                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getLevelStyle(alert.level)}`}
                          >
                            {alert.level.replace("_", " ")}
                          </span>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(alert.status)}`}
                          >
                            {alert.status.replace("_", " ")}
                          </span>

                        </div>

                        <h3 className="text-base font-semibold text-gray-900">
                          {alert.title}
                        </h3>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                          {alert.message}
                        </p>

                      </div>

                      <button
                        onClick={() => handleDelete(alert.id)}
                        disabled={deletingId === alert.id}
                        className="self-start rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === alert.id ? "Deleting..." : "Delete"}
                      </button>

                    </div>

                    {/* Crop Information */}
                    <div className="flex flex-col gap-1 rounded-lg bg-gray-50 p-3 text-sm sm:flex-row sm:items-center sm:justify-between">

                      <div>
                        <span className="font-medium text-gray-700">
                          Crop:
                        </span>{" "}
                        <span className="text-gray-600">
                          {alert.cropCycle.cropName}
                        </span>
                      </div>

                      <div>
                        <span className="font-medium text-gray-700">
                          Plot:
                        </span>{" "}
                        <span className="text-gray-600">
                          {alert.cropCycle.plot.name}
                        </span>
                      </div>

                      <div>
                        <span className="font-medium text-gray-700">
                          Location:
                        </span>{" "}
                        <span className="text-gray-600">
                          {alert.cropCycle.plot.location}
                        </span>
                      </div>

                    </div>

                    {/* Date and Actions */}
                    <div className="flex flex-col justify-between gap-3 border-t border-gray-100 pt-3 sm:flex-row sm:items-center">

                      <div className="text-xs text-gray-500">
                        Created: {formatDate(alert.createdAt)}
                        {alert.acknowledgedAt && (
                          <span className="ml-2">
                            · Acknowledged: {formatDate(alert.acknowledgedAt)}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">

                        {alert.status === "OPEN" && (
                          <button
                            onClick={() =>
                              handleStatusChange(alert.id, "ACKNOWLEDGED")
                            }
                            disabled={updatingId === alert.id}
                            className="rounded-lg border border-yellow-300 bg-yellow-50 px-3 py-2 text-xs font-medium text-yellow-800 transition hover:bg-yellow-100 disabled:opacity-50"
                          >
                            {updatingId === alert.id
                              ? "Updating..."
                              : "Acknowledge"}
                          </button>
                        )}

                        {alert.status === "ACKNOWLEDGED" && (
                          <button
                            onClick={() =>
                              handleStatusChange(alert.id, "RESOLVED")
                            }
                            disabled={updatingId === alert.id}
                            className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-xs font-medium text-green-800 transition hover:bg-green-100 disabled:opacity-50"
                          >
                            {updatingId === alert.id
                              ? "Updating..."
                              : "Mark as Resolved"}
                          </button>
                        )}

                        {alert.status === "RESOLVED" && (
                          <button
                            onClick={() =>
                              handleStatusChange(alert.id, "OPEN")
                            }
                            disabled={updatingId === alert.id}
                            className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                          >
                            {updatingId === alert.id
                              ? "Updating..."
                              : "Reopen"}
                          </button>
                        )}

                      </div>

                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}

          {!loading && filteredAlerts.length > 0 && (
            <p className="mt-4 text-xs text-gray-500">
              Showing {filteredAlerts.length} of {riskAlerts.length} alerts
            </p>
          )}

        </div>

      </div>
    </div>
  );
}
