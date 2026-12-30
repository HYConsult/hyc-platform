
import Image from "next/image";
import { redirect } from "next/navigation";
import prisma from "../lib/prisma";
import { getSession } from "../lib/auth";
import LogoutButton from "./LogoutButton";
import ClientNavigation from "./ClientNavigation";

export const instant = false;

export default async function ClientDashboardPage() {
  const session = await getSession();

  if (!session || session.role !== "CLIENT") {
    redirect("/client-login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      emailVerifiedAt: true,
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

  return (
    <main className="min-h-screen bg-[#FCEFDE] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between">
          <Image
            src="/HYC-Logo.png"
            alt="Healthy You Consult"
            width={180}
            height={75}
            priority
            className="h-auto w-32 object-contain sm:w-40"
          />

          <div>
  <LogoutButton />
</div>
        </header>
        <ClientNavigation />

        <section className="mt-12 rounded-2xl bg-white p-8 shadow-sm sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-[#680105]">
            Welcome, {user.fullName}
          </h1>

          <p className="mt-3 leading-7 text-[#292524]">
            This is your Healthy You Consult client portal.
You can book appointments, manage your sessions, and view your payments here.
          </p>

          <div className="mt-8 rounded-xl border border-[#680105]/10 p-5">
            <h2 className="font-semibold text-[#680105]">
              Account Information
            </h2>

            <p className="mt-3 text-sm text-[#292524]">
              <strong>Name:</strong> {user.fullName}
            </p>

            <p className="mt-2 text-sm text-[#292524]">
              <strong>Email:</strong> {user.email}
            </p>
          </div>

          <p className="mt-8 text-sm text-[#292524]">
            Knowledge for Today. Confidence for Tomorrow.
          </p>
        </section>
      </div>
    </main>
  );
}
