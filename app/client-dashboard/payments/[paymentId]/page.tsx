
import DownloadReceiptButton from "./DownloadReceiptButton";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import prisma from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";

export const instant = false;

const formatCurrency = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

export default async function PaymentReceiptPage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const session = await getSession();

  if (!session || session.role !== "CLIENT") {
    redirect("/client-login");
  }

  const { paymentId } = await params;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      isActive: true,
      emailVerifiedAt: true,
      role: true,
    },
  });

  if (
    !user ||
    user.role !== "CLIENT" ||
    !user.isActive ||
    !user.emailVerifiedAt
  ) {
    redirect("/client-login");
  }

  const payment = await prisma.payment.findFirst({
    where: {
      id: paymentId,
      appointment: {
        clientId: user.id,
      },
    },
    include: {
      appointment: {
        include: {
          service: true,
        },
      },
    },
  });

  if (!payment) {
    notFound();
  }

  const isSuccessful = payment.status === "SUCCESSFUL";

  return (
    <main className="min-h-screen bg-[#FCEFDE] px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <header className="print:hidden flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-[#680105]">
            Payment Details
          </h1>

          <Link
            href="/client-dashboard/payments"
            className="text-sm font-semibold text-[#680105] hover:underline"
          >
            ← Back to Payments
          </Link>
        </header>

        <section className="mt-10 rounded-2xl bg-white p-8 shadow-sm sm:p-10">
          <div className="text-center">
            <h2 className="font-serif text-2xl font-bold text-[#680105]">
              {isSuccessful ? "Payment Receipt" : "Payment Details"}
            </h2>

            <p className="mt-3 font-semibold text-[#680105]">
              {payment.status === "SUCCESSFUL"
  ? "Paid"
  : payment.status === "PENDING"
    ? "Awaiting payment"
    : payment.status === "FAILED"
      ? "Payment failed"
      : payment.status === "ABANDONED"
        ? "Payment abandoned"
        : payment.status === "REFUNDED"
          ? "Refunded"
          : payment.status}
            </p>

            <p className="mt-4 text-3xl font-bold text-[#292524]">
              {formatCurrency(payment.amount, payment.currency)}
            </p>

            {isSuccessful && (
              <p className="mt-2 text-sm text-gray-500">
                Payment successfully verified.
              </p>
            )}
          </div>

          <div className="mt-8 space-y-5 border-t border-stone-200 pt-6">
            <div>
              <p className="text-sm text-gray-500">Service</p>
              <p className="mt-1 font-semibold text-[#292524]">
                {payment.appointment.service.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Transaction Reference</p>
              <p className="mt-1 break-all font-semibold text-[#292524]">
                {payment.reference}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Payment Method</p>
              <p className="mt-1 font-semibold text-[#292524]">
                {payment.method?.replace("_", " ") ?? "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Payment Date</p>
              <p className="mt-1 font-semibold text-[#292524]">
                {new Intl.DateTimeFormat("en-NG", {
                  dateStyle: "long",
                  timeStyle: "short",
                  timeZone: "Africa/Lagos",
                }).format(payment.paidAt ?? payment.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Appointment Date</p>
              <p className="mt-1 font-semibold text-[#292524]">
                {new Intl.DateTimeFormat("en-NG", {
                  dateStyle: "long",
                  timeZone: "Africa/Lagos",
                }).format(payment.appointment.scheduledAt)}
              </p>
            </div>
          </div>

          {!isSuccessful && (
            <p className="mt-8 rounded-lg bg-[#FCEFDE] p-4 text-sm text-[#680105]">
              This payment has not been confirmed as successful. A receipt
              will be available once payment verification is complete.
            </p>
          )}
                    {isSuccessful && <DownloadReceiptButton />}
        </section>
      </div>
    </main>
  );
}
