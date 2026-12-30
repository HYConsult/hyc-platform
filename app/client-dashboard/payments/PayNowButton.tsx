
"use client";

import { useState } from "react";

type PayNowButtonProps = {
  appointmentId: string;
};

export default function PayNowButton({
  appointmentId,
}: PayNowButtonProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handlePayment() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ appointmentId }),
      });

            const data = await response.json();

      if (
        response.ok &&
        data.success &&
        typeof data.authorizationUrl === "string"
      ) {
        window.location.assign(data.authorizationUrl);
        return;
      }

      setMessage(
        data.message || "Unable to start payment. Please try again."
      );
    } catch {
      setMessage(
        "Unable to connect to the payment service. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        aria-busy={loading}
        onClick={handlePayment}
        disabled={loading}
        className="rounded-lg bg-[#680105] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4f0004] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Please wait..." : "Pay Now"}
      </button>

      {message && (
        <p
          role="alert"
          className="mt-3 text-sm text-[#680105]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
