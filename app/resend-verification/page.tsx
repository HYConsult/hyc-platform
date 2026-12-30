
"use client";

import Link from "next/link";
import { useState } from "react";

export default function ResendVerificationPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/resend-verification", {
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
    <main className="min-h-screen bg-[#FCEFDE] px-6 py-12">
      <div className="mx-auto max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="text-sm font-semibold text-[#680105]">
            ← Back to Home
          </Link>

          <h1 className="mt-8 font-serif text-3xl font-bold text-[#680105]">
            Verify Your Email
          </h1>

          <p className="mt-4 leading-7 text-[#292524]">
            Haven't received your verification email, or has your link expired?
            Enter your registered email address below to request another link.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-8 shadow-sm"
        >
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
            placeholder="Enter your registered email"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#680105] focus:ring-1 focus:ring-[#680105]"
          />

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="mt-6 w-full rounded-lg bg-[#680105] px-5 py-3 font-semibold text-white transition hover:bg-[#850108] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending..." : "Resend Verification Email"}
          </button>

          {message && (
            <p
  role="status"
  className="mt-5 rounded-lg bg-green-50 p-4 text-sm leading-6 text-green-800"
>
              {message}
            </p>
          )}

          {error && (
            <p
  role="alert"
  className="mt-5 rounded-lg bg-red-50 p-4 text-sm leading-6 text-red-700"
>
              {error}
            </p>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-[#292524]">
          Already verified?{" "}
          <Link
            href="/client-login"
            className="font-semibold text-[#680105] underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
