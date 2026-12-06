
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sprout,
  Users,
  Map,
  Activity,
  AlertTriangle,
  Search,
  ChevronDown,
  ChevronRight,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import {
  getAgronomyOverview,
  type AgronomyOverview,
  type AgronomyFarmer,
} from "@/services/agronomy";

export default function AgronomyPage() {
  const [data, setData] = useState<AgronomyOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [expandedFarmers, setExpandedFarmers] = useState<string[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const result = await getAgronomyOverview();
        setData(result);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load workspace"
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredFarmers = useMemo(() => {
    if (!data) return [];

    const query = search.toLowerCase().trim();

    return data.farmers.filter(
      (farmer) =>
        farmer.name.toLowerCase().includes(query) ||
        farmer.email.toLowerCase().includes(query) ||
        farmer.plots.some((plot) =>
          plot.name.toLowerCase().includes(query)
        )
    );
  }, [data, search]);

  function toggleFarmer(id: string) {
    setExpandedFarmers((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f8f4]">
        <div className="flex items-center gap-3 text-[#245538]">
          <Loader2 className="animate-spin" size={25} />
          Loading Agronomy Workspace...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#f5f8f4] p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl p-8 shadow-sm">
          <AlertTriangle className="text-red-500 mb-3" size={32} />
          <h1 className="text-xl font-bold text-gray-800">
            Unable to load Agronomy Workspace
          </h1>
          <p className="text-red-600 mt-2">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-5 text-[#245538] font-medium"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Farmers",
      value: data.stats.totalFarmers,
      icon: Users,
    },
    {
      label: "Total Plots",
      value: data.stats.totalPlots,
      icon: Map,
    },
    {
      label: "Active Crop Cycles",
      value: data.stats.activeCropCycles,
      icon: Sprout,
    },
    {
      label: "Open Risk Alerts",
      value: data.stats.openRiskAlerts,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f8f4]">
      <main className="max-w-7xl mx-auto p-6 lg:p-10">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-[#39754c] mb-4"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold text-[#173d2b]">
              Agronomy Workspace
            </h1>

            <p className="text-gray-500 mt-2">
              Monitor farmers, agricultural plots and crop activities.
            </p>
          </div>

          <div className="bg-white border border-green-100 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 text-[#245538]">
              <Activity size={19} />
              <span className="font-semibold text-sm">
                FarmPulse Management
              </span>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-6 border border-green-100 shadow-sm"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-3xl font-bold text-[#173d2b] mt-2">
                      {stat.value}
                    </p>
                  </div>

                  <div className="bg-[#edf5ee] p-3 rounded-xl">
                    <Icon className="text-[#39754c]" size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Farmers */}
        <section className="bg-white rounded-2xl border border-green-100 shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-[#173d2b]">
                Farmers Overview
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                View farmers and their agricultural activities.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search farmer or plot..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-200"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredFarmers.length === 0 && (
              <div className="text-center py-10 text-gray-500">
                No farmers found.
              </div>
            )}

            {filteredFarmers.map((farmer: AgronomyFarmer) => {
              const expanded = expandedFarmers.includes(farmer.id);

              return (
                <div
                  key={farmer.id}
                  className="border border-gray-100 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() => toggleFarmer(farmer.id)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-[#f8fbf7]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-[#edf5ee] p-3 rounded-full">
                        <Users className="text-[#39754c]" size={21} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {farmer.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {farmer.email}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {farmer.plots.length} plot(s)
                        </p>
                      </div>
                    </div>

                    {expanded ? (
                      <ChevronDown className="text-gray-500" />
                    ) : (
                      <ChevronRight className="text-gray-500" />
                    )}
                  </button>

                  {expanded && (
                    <div className="bg-[#f8fbf7] border-t p-5 space-y-4">
                      {farmer.plots.length === 0 && (
                        <p className="text-sm text-gray-500">
                          This farmer has no plots yet.
                        </p>
                      )}

                      {farmer.plots.map((plot) => (
                        <div
                          key={plot.id}
                          className="bg-white rounded-xl border p-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
                            <div>
                              <h4 className="font-semibold text-[#245538]">
                                {plot.name}
                              </h4>
                              <p className="text-sm text-gray-500">
                                {plot.location}
                              </p>
                            </div>

                            <span className="text-sm text-gray-600">
                              {plot.area} hectares
                            </span>
                          </div>

                          <div className="mt-4">
                            <p className="text-sm font-semibold text-gray-700 mb-3">
                              Crop Cycles ({plot.cropCycles.length})
                            </p>

                            {plot.cropCycles.length === 0 && (
                              <p className="text-sm text-gray-400">
                                No crop cycles registered.
                              </p>
                            )}

                            <div className="space-y-3">
                              {plot.cropCycles.map((cycle) => (
                                <div
                                  key={cycle.id}
                                  className="border-l-4 border-green-500 pl-4 py-2"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-medium text-gray-800">
                                      {cycle.cropName}
                                    </span>

                                    <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                                      {cycle.status}
                                    </span>
                                  </div>

                                  <p className="text-xs text-gray-500 mt-1">
                                    Started:{" "}
                                    {new Date(
                                      cycle.startDate
                                    ).toLocaleDateString()}
                                  </p>

                                  <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                                    <span>
                                      {cycle.fieldLogs.length} recent log(s)
                                    </span>
                                    <span>
                                      {cycle.riskAlerts.filter(
                                        (alert) => alert.status === "OPEN"
                                      ).length}{" "}
                                      open alert(s)
                                    </span>
                                  </div>

                                  {cycle.riskAlerts.length > 0 && (
                                    <div className="mt-3 space-y-2">
                                      {cycle.riskAlerts.map((alert) => (
                                        <div
                                          key={alert.id}
                                          className="flex items-start gap-2 text-sm"
                                        >
                                          <AlertTriangle
                                            size={16}
                                            className={
                                              alert.level === "HIGH_RISK"
                                                ? "text-red-500 mt-0.5"
                                                : "text-amber-500 mt-0.5"
                                            }
                                          />
                                          <div>
                                            <p className="text-gray-700 font-medium">
                                              {alert.title}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                              {alert.level} · {alert.status}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
