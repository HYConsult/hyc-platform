"use client";

import Link from "next/link";

const navigationItems = [
  { label: "Dashboard", href: "/client-dashboard" },
  { label: "My Profile", href: "/client-dashboard/profile" },
  { label: "Book a Session", href: "/client-dashboard/book-session" },
  { label: "My Appointments", href: "/client-dashboard/appointments" },
  { label: "Payments", href: "/client-dashboard/payments" },
];

export default function ClientNavigation() {
  return (
    <nav className="mt-8 rounded-xl bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {navigationItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-[#680105] transition hover:bg-[#FCEFDE]"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}