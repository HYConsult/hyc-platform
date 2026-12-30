
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function ClientLoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed. Please try again.");
      }

      window.location.href = "/client-dashboard";
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We could not complete your sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-white px-6 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="relative flex items-center justify-center">
          <Link
            href="/"
            className="absolute left-0 text-sm font-semibold text-[#680105] hover:underline"
          >
            ← Back to Home
          </Link>

          <Image
            src="/HYC-Logo.png"
            alt="Healthy You Consult"
            width={220}
            height={90}
            priority
            className="h-auto w-36 object-contain sm:w-44"
          />
        </div>

        <section className="mx-auto mt-8 max-w-md">
          <div className="mb-8 text-center">
            <p className="mt-3 text-sm leading-6 text-[#292524]">
              Sign in to access your Healthy You Consult client account.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#680105]/10 bg-white p-7 shadow-sm sm:p-9"
          >
            <div className="mb-5">
              <label
                htmlFor="identifier"
                className="mb-2 block text-sm font-semibold text-[#292524]"
              >
                Email Address or Username
              </label>

              <input
                id="identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Enter your email address or username"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
              />
            </div>

            <div className="mb-5">
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#292524]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-20 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#680105]"
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 7 9 7a13.2 13.2 0 0 1-3 3.5" />
                      <path d="M6.2 6.2C3.6 7.8 2 12 2 12s4 7 10 7a10 10 0 0 0 4-.8" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="21"
                      height="21"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="mb-5 text-right">
              <Link
                href="/forgot-password"
                className="text-sm font-semibold text-[#680105] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            {error && (
  <p
    role="alert"
    className="mb-5 rounded-lg bg-red-50 p-3 text-sm leading-6 text-red-700"
  >
    {error}
  </p>
)}

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="w-full rounded-lg bg-[#680105] px-5 py-3 font-semibold text-white transition hover:bg-[#850108] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <p className="mt-6 text-center text-sm text-[#292524]">
              Haven't verified your email?{" "}
              <Link
                href="/resend-verification"
                className="font-semibold text-[#680105] underline"
              >
                Resend verification
              </Link>
            </p>
          </form>

          <p className="mt-7 text-center text-sm text-[#292524]">
            Don't have an account?{" "}
            <Link
              href="/client-signup"
              className="font-semibold text-[#680105] underline"
            >
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
