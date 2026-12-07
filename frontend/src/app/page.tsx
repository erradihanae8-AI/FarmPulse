
"use client";

import { useEffect, useState } from "react";
import { logout } from "@/services/auth";
import { useRouter } from "next/navigation";

import {
  Sprout,
  LayoutDashboard,
  Map,
  Wheat,
  ClipboardList,
  AlertTriangle,
  BrainCircuit,
  Search,
  Bell,
  Plus,
  Droplets,
  ThermometerSun,
  TrendingUp,
  CloudSun,
  Package,
  BarChart3,
  Users,
  ShieldCheck,
} from "lucide-react";

import {
  getDashboardStats,
  type DashboardStats,
} from "@/services/dashboard";

import { getPlots, type Plot } from "@/services/plots";
import { getRiskAlerts, type RiskAlert } from "@/services/riskAlerts";

import {
  getPlotWeather,
  type PlotWeatherResponse,
} from "@/services/weather";

import { getFieldLogs, type FieldLog } from "@/services/fieldLogs";

export default function Home() {
  const router = useRouter();

  // Logout
  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  // Prevent server/client hydration mismatch
  const [mounted, setMounted] = useState(false);

  // Role-based access
  const [canAccessAgronomy, setCanAccessAgronomy] = useState(false);
  const [canAccessAdmin, setCanAccessAdmin] = useState(false);

  const [dashboardStats, setDashboardStats] =
    useState<DashboardStats | null>(null);

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  const [plots, setPlots] = useState<Plot[]>([]);
  const [plotsLoading, setPlotsLoading] = useState(true);
  const [plotsError, setPlotsError] = useState("");

  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [alertsError, setAlertsError] = useState("");

  const [weatherData, setWeatherData] =
    useState<PlotWeatherResponse | null>(null);

  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState("");

  const [fieldLogs, setFieldLogs] = useState<FieldLog[]>([]);
  const [fieldLogsLoading, setFieldLogsLoading] = useState(true);
  const [fieldLogsError, setFieldLogsError] = useState("");

  // Read authenticated user's role after hydration
  useEffect(() => {
    setMounted(true);

    try {
      const storedUser = localStorage.getItem("farmPulseUser");

      if (!storedUser) {
        setCanAccessAgronomy(false);
        setCanAccessAdmin(false);
        return;
      }

      const user = JSON.parse(storedUser);

      setCanAccessAgronomy(
        user.role === "ADMIN" || user.role === "AGRONOMIST"
      );

      setCanAccessAdmin(user.role === "ADMIN");
    } catch (error) {
      console.error("Unable to read user information:", error);
      setCanAccessAgronomy(false);
      setCanAccessAdmin(false);
    }
  }, []);

  // Format dates consistently
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(parsedDate);
  };

  const formatAlertDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }).format(parsedDate);
  };

  const formatForecastDate = (date: string) => {
    const parsedDate = new Date(`${date}T12:00:00Z`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(parsedDate);
  };

  const formatQuantity = (value: number) => {
    return new Intl.NumberFormat("en-GB", {
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Fetch dashboard statistics
  useEffect(() => {
    let cancelled = false;

    getDashboardStats()
      .then((data) => {
        if (!cancelled) {
          setDashboardStats(data);
          setStatsError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setStatsError(
            error instanceof Error
              ? error.message
              : "Unable to load dashboard statistics."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setStatsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch plots
  useEffect(() => {
    let cancelled = false;

    getPlots()
      .then((data) => {
        if (!cancelled) {
          setPlots(data);
          setPlotsError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setPlotsError(
            error instanceof Error
              ? error.message
              : "Unable to load plots."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setPlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch field logs
  useEffect(() => {
    let cancelled = false;

    getFieldLogs()
      .then((data) => {
        if (!cancelled) {
          setFieldLogs(data);
          setFieldLogsError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setFieldLogsError(
            error instanceof Error
              ? error.message
              : "Unable to load field activities."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setFieldLogsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch risk alerts
  useEffect(() => {
    let cancelled = false;

    getRiskAlerts()
      .then((data) => {
        if (!cancelled) {
          setAlerts(data);
          setAlertsError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setAlertsError(
            error instanceof Error
              ? error.message
              : "Unable to load risk alerts."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setAlertsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch weather for the first plot with GPS coordinates
  useEffect(() => {
    if (plotsLoading) return;

    if (plotsError) {
      setWeatherError("Unable to load plots for weather information.");
      setWeatherLoading(false);
      return;
    }

    const plotWithCoordinates = plots.find(
      (plot) => plot.latitude != null && plot.longitude != null
    );

    if (!plotWithCoordinates) {
      setWeatherError("No plot with GPS coordinates was found.");
      setWeatherLoading(false);
      return;
    }

    let cancelled = false;

    setWeatherLoading(true);
    setWeatherError("");

    getPlotWeather(plotWithCoordinates.id)
      .then((data: PlotWeatherResponse) => {
        if (!cancelled) {
          setWeatherData(data);
          setWeatherError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setWeatherError(
            error instanceof Error
              ? error.message
              : "Unable to load weather data."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [plots, plotsLoading, plotsError]);

  const getLogTypeLabel = (type: FieldLog["type"]) => {
    switch (type) {
      case "PLANTING":
        return "Planting";
      case "IRRIGATION":
        return "Irrigation";
      case "INPUT":
        return "Input";
      case "HARVEST":
        return "Harvest";
      case "SYMPTOM":
        return "Symptom";
      default:
        return type;
    }
  };

  const getRiskLevelLabel = (level: RiskAlert["level"]) => {
    switch (level) {
      case "HIGH_RISK":
        return "High Risk";
      case "WATCH":
        return "Watch";
      case "INFO":
        return "Info";
      default:
        return level;
    }
  };

  const getRiskLevelStyle = (level: RiskAlert["level"]) => {
    switch (level) {
      case "HIGH_RISK":
        return "bg-red-100 text-red-700";
      case "WATCH":
        return "bg-amber-100 text-amber-700";
      case "INFO":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const harvestAnalytics = dashboardStats?.harvestAnalytics;

  const stats = [
    {
      label: "Total plots",
      value: dashboardStats
        ? String(dashboardStats.totalPlots)
        : statsLoading
          ? "..."
          : "—",
      detail: "Across your farm",
      icon: Map,
    },
    {
      label: "Active crop cycles",
      value: dashboardStats
        ? String(dashboardStats.activeCropCycles)
        : statsLoading
          ? "..."
          : "—",
      detail: "Currently growing",
      icon: Wheat,
    },
    {
      label: "Risk alerts",
      value: dashboardStats
        ? String(dashboardStats.openRiskAlerts)
        : statsLoading
          ? "..."
          : "—",
      detail: "Open alerts",
      icon: AlertTriangle,
    },
    {
      label: "Field activities",
      value: dashboardStats
        ? String(dashboardStats.monthlyFieldActivities)
        : statsLoading
          ? "..."
          : "—",
      detail: "Recorded this month",
      icon: ClipboardList,
    },
  ];

  // Keep server HTML and first browser render identical
  if (!mounted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f9f6]">
        <div className="text-center">
          <Sprout
            className="mx-auto mb-3 animate-pulse text-[#39754c]"
            size={40}
          />
          <p className="text-sm font-medium text-gray-600">
            Loading FarmPulse dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f9f6] text-[#1c2b23]">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#173d2b] px-5 py-7 text-white md:flex">

          <div className="mb-10 flex items-center gap-3">
            <div className="rounded-xl bg-[#b8d9a8] p-2 text-[#173d2b]">
              <Sprout size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold">FarmPulse</h1>
              <p className="text-xs text-green-200">Smart Agriculture</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-green-300">
            Workspace
          </p>

          <nav className="space-y-2">
            <a
              href="/"
              className="flex items-center gap-3 rounded-xl bg-[#2c6043] px-4 py-3 text-sm font-medium"
            >
              <LayoutDashboard size={19} /> Dashboard
            </a>

            <a
              href="/plots"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
            >
              <Map size={19} /> My Plots
            </a>

            <a
              href="/crop-cycles"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
            >
              <Wheat size={19} /> Crop Cycles
            </a>

            <a
              href="/field-logs"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
            >
              <ClipboardList size={19} /> Field Logs
            </a>

            <a
              href="/alerts"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
            >
              <AlertTriangle size={19} /> Risk Alerts
            </a>

            {/* Agronomy Workspace - ADMIN and AGRONOMIST */}
            {canAccessAgronomy && (
              <a
                href="/agronomy"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
              >
                <Users size={19} />
                Agronomy Workspace
              </a>
            )}

            {/* Admin Workspace - ADMIN only */}
            {canAccessAdmin && (
              <a
                href="/admin"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
              >
                <ShieldCheck size={19} />
                Admin Workspace
              </a>
            )}
          </nav>

          <p className="mb-3 mt-9 text-xs font-semibold uppercase tracking-wider text-green-300">
            Intelligence
          </p>

          <nav className="space-y-2">
            <a
              href="/symptoms"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
            >
              <Search size={19} /> Symptom Lookup
            </a>

            <a
              href="/recommendations"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-[#2c6043]"
            >
              <BrainCircuit size={19} /> Recommendations
            </a>
          </nav>

          {/* Sidebar bottom section */}
          <div className="mt-auto rounded-2xl border border-green-700 bg-[#214d35] p-4">
            <p className="text-sm font-semibold">
              Grow smarter every day
            </p>

            <p className="mt-2 text-xs leading-5 text-green-200">
              Monitor your fields and make informed decisions.
            </p>
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20 hover:text-white"
          >
            <span className="text-lg">↪</span>
            Logout
          </button>
        </aside>

        {/* Main content */}
        <section className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4 md:px-9">
            <div>
              <p className="text-sm text-gray-500">Farm management</p>
              <h2 className="text-xl font-bold">Dashboard</h2>
            </div>

            <div className="flex items-center gap-4">
              <button
                aria-label="Notifications"
                className="relative rounded-full p-2 hover:bg-gray-100"
              >
                <Bell size={21} />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
              </button>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dcebd5] font-bold text-[#245538]">
                G
              </div>
            </div>
          </header>

          <div className="space-y-7 p-5 md:p-9">

            {/* Welcome */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold">
                  Welcome back, Grower!
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Here is what is happening on your farm today.
                </p>
              </div>

              <a
                href="/field-logs"
                className="flex items-center gap-2 rounded-xl bg-[#245538] px-4 py-3 text-sm font-semibold text-white hover:bg-[#173d2b]"
              >
                <Plus size={18} /> Add field activity
              </a>
            </div>

            {/* Main statistics */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">
                        {stat.label}
                      </p>

                      <div className="rounded-xl bg-[#edf5e9] p-2 text-[#39754c]">
                        <Icon size={20} />
                      </div>
                    </div>

                    <p className="mt-4 text-3xl font-bold">
                      {stat.value}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {stat.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Field Activities Breakdown */}
            <section>
              <div className="mb-4">
                <h3 className="text-lg font-bold">
                  Field Activities Breakdown
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Activities recorded this month by type
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Planting",
                    value: dashboardStats?.fieldLogsByType?.planting,
                    icon: Sprout,
                    color: "bg-green-100 text-green-700",
                  },
                  {
                    label: "Irrigation",
                    value: dashboardStats?.fieldLogsByType?.irrigation,
                    icon: Droplets,
                    color: "bg-blue-100 text-blue-700",
                  },
                  {
                    label: "Input",
                    value: dashboardStats?.fieldLogsByType?.input,
                    icon: ClipboardList,
                    color: "bg-amber-100 text-amber-700",
                  },
                  {
                    label: "Harvest",
                    value: dashboardStats?.fieldLogsByType?.harvest,
                    icon: Wheat,
                    color: "bg-orange-100 text-orange-700",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                          {item.label}
                        </p>

                        <div className={`rounded-xl p-2 ${item.color}`}>
                          <Icon size={20} />
                        </div>
                      </div>

                      <p className="mt-4 text-3xl font-bold">
                        {item.value ?? (statsLoading ? "..." : "—")}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {item.label} activities
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Risk Alerts by Severity */}
            <section>
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Active Risk Alerts by Severity
                </h2>

                <p className="text-sm text-gray-500">
                  Distribution of open risk alerts by severity level
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-700">
                        High Risk
                      </p>

                      <p className="mt-2 text-3xl font-bold text-red-800">
                        {dashboardStats?.riskAlertsBySeverity?.highRisk ?? 0}
                      </p>
                    </div>

                    <AlertTriangle className="h-8 w-8 text-red-500" />
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-amber-700">
                        Watch
                      </p>

                      <p className="mt-2 text-3xl font-bold text-amber-800">
                        {dashboardStats?.riskAlertsBySeverity?.watch ?? 0}
                      </p>
                    </div>

                    <AlertTriangle className="h-8 w-8 text-amber-500" />
                  </div>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-700">
                        Info
                      </p>

                      <p className="mt-2 text-3xl font-bold text-blue-800">
                        {dashboardStats?.riskAlertsBySeverity?.info ?? 0}
                      </p>
                    </div>

                    <Bell className="h-8 w-8 text-blue-500" />
                  </div>
                </div>
              </div>
            </section>

            {/* Harvest Analytics */}
            <section>
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="text-[#39754c]" size={22} />
                  <h2 className="text-xl font-bold">
                    Harvest Analytics
                  </h2>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  Overview of your farm production and harvest quantities
                </p>
              </div>

              {statsLoading && (
                <p className="rounded-xl bg-white p-5 text-sm text-gray-500">
                  Loading harvest analytics...
                </p>
              )}

              {!statsLoading && statsError && (
                <p className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
                  Unable to load harvest analytics.
                </p>
              )}

              {!statsLoading && !statsError && harvestAnalytics && (
                <div className="space-y-4">

                  {/* Total harvest and unprocessed logs */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-green-200 bg-[#edf5e9] p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-800">
                            Total Harvest
                          </p>

                          <p className="mt-3 text-3xl font-bold text-[#245538]">
                            {formatQuantity(harvestAnalytics.totalHarvestKg)}{" "}
                            <span className="text-lg">kg</span>
                          </p>

                          <p className="mt-2 text-xs text-green-700">
                            Total recorded harvest quantity
                          </p>
                        </div>

                        <div className="rounded-xl bg-white p-3 text-[#39754c]">
                          <Wheat size={28} />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-amber-800">
                            Unprocessed Harvest Logs
                          </p>

                          <p className="mt-3 text-3xl font-bold text-amber-900">
                            {harvestAnalytics.unprocessedHarvestLogs}
                          </p>

                          <p className="mt-2 text-xs text-amber-700">
                            Logs with missing or unsupported units
                          </p>
                        </div>

                        <div className="rounded-xl bg-white p-3 text-amber-600">
                          <Package size={28} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Harvest by Crop and Plot */}
                  <div className="grid gap-4 xl:grid-cols-2">

                    {/* Harvest by Crop */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <div className="mb-5 flex items-center gap-2">
                        <Sprout className="text-green-600" size={20} />

                        <div>
                          <h3 className="font-bold">
                            Harvest by Crop
                          </h3>

                          <p className="text-xs text-gray-500">
                            Production quantity for each crop
                          </p>
                        </div>
                      </div>

                      {harvestAnalytics.harvestByCrop.length === 0 ? (
                        <p className="py-6 text-center text-sm text-gray-500">
                          No harvest data available yet.
                        </p>
                      ) : (
                        <div className="space-y-5">
                          {harvestAnalytics.harvestByCrop.map((crop) => {
                            const percentage =
                              harvestAnalytics.totalHarvestKg > 0
                                ? (crop.totalKg /
                                    harvestAnalytics.totalHarvestKg) *
                                  100
                                : 0;

                            return (
                              <div key={crop.cropName}>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                  <span className="text-sm font-medium text-gray-700">
                                    {crop.cropName}
                                  </span>

                                  <span className="text-sm font-semibold text-gray-900">
                                    {formatQuantity(crop.totalKg)} kg
                                  </span>
                                </div>

                                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                                  <div
                                    className="h-full rounded-full bg-[#39754c]"
                                    style={{
                                      width: `${Math.min(percentage, 100)}%`,
                                    }}
                                  />
                                </div>

                                <p className="mt-1 text-right text-xs text-gray-400">
                                  {percentage.toFixed(1)}% of total harvest
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Harvest by Plot */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <div className="mb-5 flex items-center gap-2">
                        <Map className="text-green-600" size={20} />

                        <div>
                          <h3 className="font-bold">
                            Harvest by Plot
                          </h3>

                          <p className="text-xs text-gray-500">
                            Production quantity for each plot
                          </p>
                        </div>
                      </div>

                      {harvestAnalytics.harvestByPlot.length === 0 ? (
                        <p className="py-6 text-center text-sm text-gray-500">
                          No harvest data available yet.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {harvestAnalytics.harvestByPlot.map((plot) => (
                            <div
                              key={plot.plotId}
                              className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="rounded-lg bg-green-50 p-2 text-green-700">
                                  <Wheat size={19} />
                                </div>

                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold">
                                    {plot.plotName}
                                  </p>

                                  <p className="text-xs text-gray-500">
                                    Agricultural plot
                                  </p>
                                </div>
                              </div>

                              <p className="shrink-0 text-sm font-bold text-[#245538]">
                                {formatQuantity(plot.totalKg)} kg
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Statistics API error */}
            {statsError && (
              <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                Unable to load statistics: {statsError}
              </div>
            )}

            {/* Plots and Weather */}
            <div className="grid gap-5 xl:grid-cols-3">

              {/* My plots */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">My plots</h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Overview of your agricultural plots
                    </p>
                  </div>

                  <a
                    href="/plots"
                    className="text-sm font-semibold text-[#39754c]"
                  >
                    View all
                  </a>
                </div>

                <div className="space-y-5">
                  {plotsLoading && (
                    <p className="text-sm text-gray-500">
                      Loading plots...
                    </p>
                  )}

                  {plotsError && (
                    <p className="text-sm text-red-600">
                      Unable to load plots: {plotsError}
                    </p>
                  )}

                  {!plotsLoading && !plotsError && plots.length === 0 && (
                    <p className="text-sm text-gray-500">
                      No plots found. Add your first agricultural plot.
                    </p>
                  )}

                  {!plotsLoading &&
                    !plotsError &&
                    plots.map((plot) => (
                      <div
                        key={plot.id}
                        className="rounded-xl border border-gray-100 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{plot.name}</p>

                            <p className="mt-1 text-xs text-gray-500">
                              {plot.location}
                            </p>
                          </div>

                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            Registered
                          </span>
                        </div>

                        <p className="mt-3 text-sm text-gray-600">
                          Area: {plot.area} ha
                        </p>
                      </div>
                    ))}
                </div>
              </div>

              {/* Weather */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="font-bold">Weather overview</h3>

                <p className="mt-1 text-xs text-gray-500">
                  {weatherData
                    ? weatherData.plot
                    : "Live weather information"}
                </p>

                {weatherLoading && (
                  <p className="mt-6 text-sm text-gray-500">
                    Loading weather data...
                  </p>
                )}

                {weatherError && (
                  <p className="mt-6 text-sm text-red-600">
                    {weatherError}
                  </p>
                )}

                {!weatherLoading && !weatherError && weatherData && (
                  <>
                    <div className="mt-6 flex items-center gap-4">
                      <CloudSun size={48} className="text-amber-500" />

                      <div>
                        <p className="text-3xl font-bold">
                          {Math.round(
                            weatherData.weather.current.temperature_2m
                          )}°C
                        </p>

                        <p className="text-sm text-gray-500">
                          Current temperature
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 space-y-4 border-t border-gray-100 pt-5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-500">
                          <Droplets size={17} /> Humidity
                        </span>

                        <strong>
                          {weatherData.weather.current.relative_humidity_2m}%
                        </strong>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-500">
                          <ThermometerSun size={17} /> Temperature
                        </span>

                        <strong>
                          {weatherData.weather.current.temperature_2m}°C
                        </strong>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-500">
                          <Droplets size={17} /> Precipitation
                        </span>

                        <strong>
                          {weatherData.weather.current.precipitation} mm
                        </strong>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-500">
                          <CloudSun size={17} /> Wind speed
                        </span>

                        <strong>
                          {weatherData.weather.current.wind_speed_10m} km/h
                        </strong>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-gray-100 pt-4">
                      <p className="mb-3 text-sm font-semibold">
                        Next 3 days forecast
                      </p>

                      <div className="space-y-3">
                        {weatherData.weather.daily.time.map((day, index) => (
                          <div
                            key={day}
                            className="flex items-center justify-between text-xs"
                          >
                            <span className="text-gray-500">
                              {formatForecastDate(day)}
                            </span>

                            <span className="font-medium">
                              {Math.round(
                                weatherData.weather.daily.temperature_2m_min[index]
                              )}
                              ° /{" "}
                              {Math.round(
                                weatherData.weather.daily.temperature_2m_max[index]
                              )}
                              °C
                            </span>

                            <span className="text-gray-500">
                              {weatherData.weather.daily.precipitation_probability_max[index]}%
                              rain
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Recent risk alerts */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold">Recent risk alerts</h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Alerts that may need your attention
                  </p>
                </div>

                <a
                  href="/alerts"
                  className="text-sm font-semibold text-[#39754c]"
                >
                  View all
                </a>
              </div>

              {alertsLoading && (
                <p className="py-4 text-sm text-gray-500">
                  Loading risk alerts...
                </p>
              )}

              {alertsError && (
                <p className="py-4 text-sm text-red-600">
                  Unable to load alerts: {alertsError}
                </p>
              )}

              {!alertsLoading && !alertsError && alerts.length === 0 && (
                <p className="py-4 text-sm text-gray-500">
                  No risk alerts found.
                </p>
              )}

              {!alertsLoading && !alertsError && alerts.length > 0 && (
                <div className="divide-y divide-gray-100">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1 rounded-lg bg-amber-50 p-2 text-amber-600">
                          <AlertTriangle size={18} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold">
                            {alert.title}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {alert.cropCycle.plot.name} ·{" "}
                            {alert.cropCycle.cropName}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-gray-500">
                            {alert.message}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {formatAlertDate(alert.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getRiskLevelStyle(
                            alert.level
                          )}`}
                        >
                          {getRiskLevelLabel(alert.level)}
                        </span>

                        <span className="text-xs text-gray-400">
                          {alert.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Field Activities */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold">
                    Recent Field Activities
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Latest activities recorded on your farm
                  </p>
                </div>

                <a
                  href="/field-logs"
                  className="text-sm font-semibold text-[#39754c]"
                >
                  View all
                </a>
              </div>

              {fieldLogsLoading && (
                <p className="py-4 text-sm text-gray-500">
                  Loading activities...
                </p>
              )}

              {fieldLogsError && (
                <p className="py-4 text-sm text-red-600">
                  Unable to load field activities: {fieldLogsError}
                </p>
              )}

              {!fieldLogsLoading &&
                !fieldLogsError &&
                fieldLogs.length === 0 && (
                  <p className="py-4 text-sm text-gray-500">
                    No field activities found.
                  </p>
                )}

              {!fieldLogsLoading &&
                !fieldLogsError &&
                fieldLogs.length > 0 && (
                  <div className="divide-y divide-gray-100">
                    {fieldLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap items-start justify-between gap-3 py-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-1 rounded-lg bg-[#edf5e9] p-2 text-[#39754c]">
                            {log.type === "IRRIGATION" ? (
                              <Droplets size={18} />
                            ) : log.type === "PLANTING" ? (
                              <Sprout size={18} />
                            ) : log.type === "HARVEST" ? (
                              <Wheat size={18} />
                            ) : (
                              <ClipboardList size={18} />
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-semibold">
                              {getLogTypeLabel(log.type)}
                            </p>

                            <p className="mt-1 text-sm text-gray-700">
                              {log.description}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {log.cropCycle.cropName} ·{" "}
                              {log.cropCycle.plot.name}
                            </p>

                            {log.quantity !== null && (
                              <p className="mt-1 text-xs text-gray-500">
                                Quantity: {log.quantity} {log.unit ?? ""}
                              </p>
                            )}
                          </div>
                        </div>

                        <span className="text-xs text-gray-400">
                          {formatDate(log.date)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            {/* Smart insights */}
            <div className="flex items-center gap-3 rounded-2xl bg-[#eaf3e5] p-5">
              <TrendingUp
                className="shrink-0 text-[#39754c]"
                size={25}
              />

              <div>
                <p className="text-sm font-semibold text-[#245538]">
                  FarmPulse smart insights
                </p>

                <p className="mt-1 text-xs leading-5 text-[#52745b]">
                  Use weather information and field observations to guide
                  your next agricultural decisions.
                </p>
              </div>
            </div>

            <p className="text-center text-xs text-gray-400">
              FarmPulse · Agricultural decision-support platform
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}
