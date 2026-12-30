
"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function PaymentCallbackContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Verifying your payment...");
  const [paymentId, setPaymentId] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyPayment() {
      if (!reference) {
        setMessage("No payment reference was provided.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/payments/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reference }),
        });

        const data = await response.json();

        if (!active) return;

        if (response.ok && data.success) {
          setMessage("Your payment has been successfully verified.");

          if (typeof data.paymentId === "string") {
            setPaymentId(data.paymentId);
          }
        } else {
          setMessage(
            data.message || "We could not confirm your payment."
          );
        }
      } catch {
        if (active) {
          setMessage(
            "Unable to verify your payment right now. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [reference]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FCEFDE] px-6 py-10">
      <section className="w-full max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm sm:p-10">
        <h1 className="font-serif text-2xl font-bold text-[#680105]">
          Payment Confirmation
        </h1>

        <p
  className="mt-5 text-base text-[#292524]"
  role={loading || paymentId ? "status" : "alert"}
>
          {loading ? "Please wait..." : message}
        </p>

        {paymentId && (
          <Link
            href={`/client-dashboard/payments/${paymentId}`}
            className="mt-8 inline-block rounded-lg bg-[#680105] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4f0004]"
          >
            View Payment Receipt
          </Link>
        )}

        {!loading && (
          <Link
            href="/client-dashboard/payments"
            className="mt-6 block text-sm font-semibold text-[#680105] hover:underline"
          >
            Return to Payments
          </Link>
        )}
      </section>
    </main>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FCEFDE]">
          <p className="text-[#680105]">Loading payment confirmation...</p>
        </main>
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  );
}
