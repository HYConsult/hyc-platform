
"use client";

import { useState } from "react";

type VerifyEmailFormProps = {
  token: string;
};

export default function VerifyEmailForm({
  token,
}: VerifyEmailFormProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleVerification() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const result = await response.json();

      setMessage(
        result.message || "We could not verify your email. Please try again."
      );

      setSuccess(response.ok && result.success === true);
    } catch {
      setMessage(
        "Something went wrong. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-[#680105]">
        Verify Your Email
      </h1>

      {!token ? (
  <div className="mt-4">
    <p className="text-sm leading-6 text-red-700">
      This verification link is invalid or incomplete. Please request a new verification email.
    </p>

    <a
      href="/resend-verification"
      className="mt-5 inline-block rounded-lg bg-[#680105] px-5 py-3 font-medium text-white hover:opacity-90"
    >
      Request New Verification Email
    </a>
  </div>
) : !message && (
        <>
          <p className="mt-4 text-sm leading-6 text-stone-600">
            Click the button below to verify your email address and activate
            your Healthy You Consult account.
          </p>

          <button
            type="button"
            onClick={handleVerification}
            disabled={loading || !token}
            aria-busy={loading}
            className="mt-6 w-full rounded-lg bg-[#680105] px-5 py-3 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify My Email"}
          </button>
        </>
      )}

      {message && (
        <div className="mt-5">
          <p
  role={success ? "status" : "alert"}
  className={`text-sm leading-6 ${
    success ? "text-green-700" : "text-red-700"
  }`}
>
            {message}
          </p>

          {success && (
            <a
              href="/client-login"
              className="mt-5 inline-block rounded-lg bg-[#680105] px-5 py-3 font-medium text-white hover:opacity-90"
            >
              Proceed to Login
            </a>
          )}
        </div>
      )}
    </div>
  );
}
