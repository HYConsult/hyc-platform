
import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "../../lib/prisma";
import { getSession } from "../../lib/auth";
import ClientNavigation from "../ClientNavigation";
import ProfileForm from "./ProfileForm";

export const instant = false;

export default async function ClientProfilePage() {
  const session = await getSession();

  if (!session || session.role !== "CLIENT") {
    redirect("/client-login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      fullName: true,
      email: true,
      phone: true,
      username: true,
      createdAt: true,
      emailVerifiedAt: true,
      role: true,
      isActive: true,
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
          <h1 className="font-serif text-2xl font-bold text-[#680105]">
            My Profile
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
            Personal Information
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#292524]">
            Your account information registered with Healthy You Consult.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="mt-1 font-semibold text-[#292524]">
                {user.fullName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 font-semibold text-[#292524]">
                {user.email}
              </p>
            </div>

            <ProfileForm
              phone={user.phone}
              username={user.username}
            />

            <div>
              <p className="text-sm text-gray-500">Account Status</p>
              <p className="mt-1 font-semibold text-green-700">
                Active
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Verification</p>
              <p className="mt-1 font-semibold text-green-700">
                Verified
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Registration Date</p>
              <p className="mt-1 font-semibold text-[#292524]">
                {user.createdAt.toLocaleDateString("en-NG", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="mt-8 border-t border-stone-200 pt-6">
  <button
    type="submit"
    form="profile-form"
    className="rounded-lg bg-[#680105] px-6 py-3 font-semibold text-white transition hover:bg-[#850108]"
  >
    Save Changes
  </button>
</div>
        </section>
      </div>
    </main>
  );
}
