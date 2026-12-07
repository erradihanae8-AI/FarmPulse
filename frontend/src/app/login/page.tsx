
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { login } from "@/services/auth";

export default function LoginPage() {
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Current year
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  // Login handler
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      await login({
        email: email.trim(),
        password,
      });

      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg md:grid-cols-2">

        {/* Left Section */}
<div
  className="relative flex flex-col justify-center overflow-hidden bg-cover bg-center p-8 text-white sm:p-12"
  style={{
    backgroundImage: "url('https://tse2.mm.bing.net/th/id/OIP.gI9FRkEsTAcKDMS6XHOU6gHaE3?r=0&pid=Api&h=220&P=0')",
  }}
>
  {/* Dark Overlay */}
  <div className="absolute inset-0 bg-green-950/75"></div>

  {/* Content */}
  <div className="relative z-10">
    <div className="mb-10">
      <h1 className="text-3xl font-bold tracking-tight">
        FarmPulse
      </h1>
    </div>

    <div>
      <h2 className="text-3xl font-bold leading-tight">
        Smart farming starts here.
      </h2>

      <p className="mt-5 leading-7 text-green-100">
        Manage your agricultural plots, monitor crop cycles,
        track field operations and stay informed about
        potential agricultural risks.
      </p>
    </div>

    <div className="mt-10 space-y-4 text-sm text-green-100">
      <p>✓ Manage your farm plots</p>
      <p>✓ Track planting and irrigation activities</p>
      <p>✓ Monitor agricultural risk alerts</p>
      <p>✓ Make better farming decisions</p>
    </div>

    <p className="mt-12 text-xs text-green-200">
      FarmPulse © {currentYear ?? 2026}
    </p>
  </div>
</div>

        {/* Right Section */}
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome Back!
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Sign in to access your FarmPulse dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Error Message */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                autoComplete="email"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-7 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-green-700 hover:text-green-800"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
