
import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "../../lib/prisma";
import { getSession } from "../../lib/auth";
import ClientNavigation from "../ClientNavigation";
import PayNowButton from "./PayNowButton";

export const instant = false;

const formatCurrency = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

export default async function PaymentsPage() {
  const session = await getSession();

  if (!session || session.role !== "CLIENT") {
    redirect("/client-login");
  }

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

  const appointments = await prisma.appointment.findMany({
    where: { clientId: user.id },
    include: {
      service: true,
      payments: {
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { scheduledAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#FCEFDE] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-[#680105]">
            Payments
          </h1>

          <Link
            href="/client-dashboard"
            className="text-sm font-semibold text-[#680105] hover:underline"
          >
            ← Back to Dashboard
          </Link>
        </header>

        <ClientNavigation />

        <section className="mt-10 rounded-2xl bg-white p-8 shadow-sm sm:p-10">
          <h2 className="font-serif text-2xl font-bold text-[#680105]">
            Your Payments
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#292524]">
            View your appointment charges, outstanding balances and payment
            history.
          </p>

          {appointments.length === 0 ? (
            <div className="mt-8 rounded-xl bg-[#FCEFDE] p-6">
              <p className="text-[#292524]">
                You have no appointments or payment records yet.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {appointments.map((appointment) => {
                const successfulPayments = appointment.payments.filter(
                  (payment) => payment.status === "SUCCESSFUL"
                );

                const amountPaid = successfulPayments.reduce(
                  (total, payment) => total + payment.amount,
                  0
                );

                const balance = Math.max(
                  appointment.price - amountPaid,
                  0
                );

                return (
                  <div
                    key={appointment.id}
                    className="rounded-xl border border-stone-200 p-6"
                  >
                    <h3 className="text-lg font-semibold text-[#680105]">
                      {appointment.service.name}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Appointment date:{" "}
                      {new Intl.DateTimeFormat("en-NG", {
                        dateStyle: "long",
                        timeZone: "Africa/Lagos",
                      }).format(appointment.scheduledAt)}
                    </p>

                    <div className="mt-5 grid gap-5 sm:grid-cols-3">
                      <div>
                        <p className="text-sm text-gray-500">
                          Appointment Fee
                        </p>
                        <p className="mt-1 font-semibold text-[#292524]">
                          {formatCurrency(
                            appointment.price,
                            appointment.currency
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Amount Paid
                        </p>
                        <p className="mt-1 font-semibold text-[#292524]">
                          {formatCurrency(
                            amountPaid,
                            appointment.currency
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Outstanding Balance
                        </p>
                        <p className="mt-1 font-semibold text-[#680105]">
                          {formatCurrency(
                            balance,
                            appointment.currency
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-stone-200 pt-4">
                      <p className="text-sm text-gray-500">
                        Payment Status
                      </p>

                      <p className="mt-1 font-semibold text-[#680105]">
                        {balance === 0
                          ? "Paid"
                          : amountPaid > 0
                            ? "Partially Paid"
                            : "Awaiting Payment"}
                      </p>
                    </div>
                                        {balance > 0 && appointment.status !== "CANCELLED" && (
                      <PayNowButton appointmentId={appointment.id} />
                    )}{appointment.payments.length === 0 && (
  <p className="mt-5 rounded-lg bg-[#FCEFDE] p-4 text-sm text-[#680105]">
    No payment transactions yet. Your payment history and receipts will
    appear here once you make a payment.
  </p>
)}
                    {appointment.payments.length > 0 && (
                      <div className="mt-5 border-t border-stone-200 pt-4">
                        <h4 className="font-semibold text-[#680105]">
                          Transaction History
                        </h4>

                        <div className="mt-3 space-y-3">
                          {appointment.payments.map((payment) => (
                            <div
                              key={payment.id}
                              className="rounded-lg bg-[#FCEFDE] p-4"
                            >
                              <p className="text-sm font-semibold text-[#292524]">
                                {formatCurrency(
                                  payment.amount,
                                  payment.currency
                                )}
                              </p>

                              <Link
  href={`/client-dashboard/payments/${payment.id}`}
  className="mt-1 block break-all text-xs text-[#680105] hover:underline"
>
  View Payment Details: {payment.reference}
</Link>

                              <p className="mt-1 text-xs text-gray-600">
                                Method: {payment.method?.replace("_", " ") ?? "Not specified"}
                              </p>

                              <p className="mt-1 text-xs font-semibold text-[#680105]">
                                Status: {payment.status === "SUCCESSFUL"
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

                              <p className="mt-1 text-xs text-gray-500">
                                {new Intl.DateTimeFormat("en-NG", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                  timeZone: "Africa/Lagos",
                                }).format(payment.createdAt)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
