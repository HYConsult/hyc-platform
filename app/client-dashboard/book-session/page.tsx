
import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/app/lib/prisma";
import { getSession } from "@/app/lib/auth";
import ClientNavigation from "../ClientNavigation";
import BookingForm from "./BookingForm";

export const instant = false;

export default async function BookSessionPage() {
  const session = await getSession();

  if (!session || session.role !== "CLIENT") {
    redirect("/client-login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      isActive: true,
      emailVerifiedAt: true,
    },
  });

  if (!user || !user.isActive || !user.emailVerifiedAt) {
    redirect("/client-login");
  }

  const services = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      durationMinutes: true,
      price: true,
      currency: true,
    },
  });

  return (
    <main className="min-h-screen bg-[#FCEFDE] px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between gap-4">
  <h1 className="font-serif text-2xl font-bold text-[#680105]">
    Book a Session
  </h1>

  <Link
    href="/client-dashboard"
    className="text-sm font-semibold text-[#680105] hover:underline"
  >
    ← Back to Dashboard
  </Link>
</header>

<p className="mt-3 text-stone-700">
  Choose your sickle cell genetic education and counselling
  service, then select an available appointment.
</p>

        <ClientNavigation />

        {services.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="text-stone-700">
              No services are currently available. Please check back soon.
            </p>
          </div>
        ) : (
          <BookingForm services={services} />
        )}


      </div>
    </main>
  );
}
