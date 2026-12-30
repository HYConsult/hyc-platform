
import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "../../lib/prisma";
import { getSession } from "../../lib/auth";
import ClientNavigation from "../ClientNavigation";

export const instant = false;

export default async function MyAppointmentsPage() {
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
            My Appointments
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
            Your Booked Sessions
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#292524]">
            View your booked sessions and their current status.
          </p>

          {appointments.length === 0 ? (
            <div className="mt-8 rounded-xl bg-[#FCEFDE] p-6">
              <p className="text-[#292524]">
                You have no appointments yet.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-5">
              {appointments.map((appointment) => {
  const hasSuccessfulPayment = appointment.payments.some(
    (payment) => payment.status === "SUCCESSFUL"
  );

  return (
    <div
                  key={appointment.id}
                  className="rounded-xl border border-stone-200 p-6"
                >
                  <h3 className="font-semibold text-lg text-[#680105]">
                    {appointment.service.name}
                  </h3>

                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-gray-500">Date</p>
                      <p className="mt-1 font-semibold text-[#292524]">
                        {new Intl.DateTimeFormat("en-NG", {
                          dateStyle: "long",
                          timeZone: "Africa/Lagos",
                        }).format(appointment.scheduledAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Time</p>
                      <p className="mt-1 font-semibold text-[#292524]">
                        {new Intl.DateTimeFormat("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                          timeZone: "Africa/Lagos",
                        }).format(appointment.scheduledAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Duration</p>
                      <p className="mt-1 font-semibold text-[#292524]">
                        {appointment.durationMinutes} minutes
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Amount</p>
                      <p className="mt-1 font-semibold text-[#292524]">
                        {new Intl.NumberFormat("en-NG", {
                          style: "currency",
                          currency: appointment.currency,
                          maximumFractionDigits: 0,
                        }).format(appointment.price)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-stone-200 pt-4">
                    <p className="text-sm text-gray-500">Appointment Status</p>
                    <p className="mt-1 font-semibold text-[#680105]">
                      {appointment.status === "PENDING"
  ? "Pending confirmation"
  : appointment.status === "CONFIRMED"
    ? "Confirmed"
    : appointment.status === "CANCELLED"
      ? "Cancelled"
      : "Completed"}
                    </p>
                  </div>

                <div className="mt-5 border-t border-stone-200 pt-4">
  <p className="text-sm text-gray-500">Payment Status</p>
  <p className="mt-1 font-semibold text-[#680105]">
    {hasSuccessfulPayment
  ? "Paid"
  : appointment.payments[0]?.status
    ? appointment.payments[0].status === "PENDING"
  ? "Awaiting payment"
  : appointment.payments[0].status === "FAILED"
    ? "Payment failed"
    : appointment.payments[0].status === "ABANDONED"
      ? "Payment abandoned"
      : appointment.payments[0].status === "REFUNDED"
        ? "Refunded"
        : appointment.payments[0].status
    : "Not paid"}
  </p>
</div>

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
