
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Something went wrong.");
      }

      setMessage(result.message);
      setEmail("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We could not process your request. Please try again."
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
            href="/client-login"
            className="absolute left-0 text-sm font-semibold text-[#680105] hover:underline"
          >
            ← Back to Sign In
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
            <h1 className="font-serif text-3xl font-bold text-[#680105]">
              Forgot Password?
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#292524]">
              Enter the email address associated with your HYC account.
              If an eligible account exists, we will send you a link to
              reset your password.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#680105]/10 bg-white p-7 shadow-sm sm:p-9"
          >
            <div className="mb-6">
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#292524]"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your registered email address"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
              />
            </div>

            {message && (
              <p
  role="status"
  className="mb-5 rounded-lg bg-green-50 p-3 text-sm leading-6 text-green-800"
>
                {message}
              </p>
            )}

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
              {loading ? "Processing..." : "Send Reset Link"}
            </button>

            <p className="mt-6 text-center text-sm text-[#292524]">
              Remember your password?{" "}
              <Link
                href="/client-login"
                className="font-semibold text-[#680105] underline"
              >
                Sign in
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
