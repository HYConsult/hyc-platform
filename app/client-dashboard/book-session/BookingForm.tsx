
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Service = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number | null;
  price: number;
  currency: string;
};

type BookingFormProps = {
  services: Service[];
};

function getLagosDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

export default function BookingForm({ services }: BookingFormProps) {
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [bookingSuccessful, setBookingSuccessful] = useState(false);

  useEffect(() => {
    if (!serviceId || !date) {
      setSlots([]);
      return;
    }

    let cancelled = false;

    async function loadSlots() {
      setLoadingSlots(true);
      setSlots([]);
      setTime("");
      setMessage("");

      try {
        const response = await fetch(
          `/api/availability?date=${encodeURIComponent(date)}&serviceId=${encodeURIComponent(serviceId)}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to check availability.");
        }

        if (!cancelled) {
          setSlots(result.slots);
        }
      } catch {
        if (!cancelled) {
          setMessage("Unable to check availability. Please try again.");
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      }
    }

    loadSlots();

    return () => {
      cancelled = true;
    };
  }, [serviceId, date]);

  async function handleBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingSuccessful(false);

    if (!serviceId || !date || !time) {
      setMessage("Please select a service, date and time.");
      setError(true);
      return;
    }

    setBooking(true);
    setMessage("");

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ serviceId, date, time }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to complete your booking.");
      }

      setMessage("Your appointment has been reserved successfully. It is pending confirmation.");
      setError(false);
      setBookingSuccessful(true);
      setTime("");
      setDate("");
      setSlots([]);
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setError(true);
    } finally {
      setBooking(false);
    }
  }

  const selectedService = services.find(
    (service) => service.id === serviceId
  );

  return (
    <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <form onSubmit={handleBooking} className="space-y-7">
        <div>
          <label
            htmlFor="service"
            className="mb-2 block font-semibold text-[#680105]"
          >
            Select a service
          </label>

          <select
            id="service"
            value={serviceId}
            onChange={(event) => {
              setServiceId(event.target.value);
              setTime("");
              setMessage("");
            }}
            required
            className="w-full rounded-lg border border-stone-300 bg-white p-3 text-stone-800 outline-none focus:border-[#680105]"
          >
            <option value="">Choose a service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </div>

        {selectedService && (
          <div className="rounded-xl bg-[#FCEFDE] p-5">
            <h2 className="font-bold text-[#680105]">
              {selectedService.name}
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-700">
              {selectedService.description}
            </p>
            <p className="mt-3 text-sm font-semibold text-stone-700">
              {selectedService.durationMinutes} minutes ·{" "}
              {selectedService.currency}{" "}
              {selectedService.price.toLocaleString("en-NG")}
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor="appointment-date"
            className="mb-2 block font-semibold text-[#680105]"
          >
            Select an appointment date
          </label>

          <input
            id="appointment-date"
            type="date"
            min={getLagosDate()}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setTime("");
              setMessage("");
            }}
            required
            disabled={!serviceId}
            className="w-full rounded-lg border border-stone-300 bg-white p-3 text-stone-800 outline-none focus:border-[#680105] disabled:bg-stone-100"
          />

          <p className="mt-2 text-xs text-stone-500">
            Appointments are available Monday to Friday, with at least 24 hours' notice.
          </p>
        </div>

        {date && serviceId && (
          <div>
            <p className="mb-3 font-semibold text-[#680105]">
              Available appointment times
            </p>

            {loadingSlots ? (
              <p className="text-sm text-stone-600">
                Checking available times...
              </p>
            ) : slots.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {slots.map((slot) => (
                  <button
                  aria-pressed={time === slot}
                  key={slot}
                    type="button"
                    onClick={() => setTime(slot)}
                    className={`rounded-lg border px-5 py-3 text-sm font-semibold transition ${
                      time === slot
                        ? "border-[#680105] bg-[#680105] text-white"
                        : "border-[#680105] text-[#680105] hover:bg-[#FCEFDE]"
                    }`}
                  >
                    {new Date(
                      `2000-01-01T${slot}:00`
                    ).toLocaleTimeString("en-GB", {
                         hour: "2-digit",
                         minute: "2-digit",
                         hour12: false,
                    })}
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-stone-100 p-4 text-sm text-stone-600">
                No appointment times are available on this date. Please choose another weekday.
              </p>
            )}
          </div>
        )}

        {time && (
          <div className="rounded-lg border border-[#680105]/20 p-4 text-sm text-stone-700">
            Selected time:{" "}
            <strong className="text-[#680105]">
              {new Date(`2000-01-01T${time}:00`).toLocaleTimeString("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})}
            </strong>
            {" "}on {date}
            <p className="mt-2">
              All appointment times are in West Africa Time (WAT).
            </p>
          </div>
        )}

        {message && (
  <div
    role={error ? "alert" : "status"}
    className={`rounded-lg p-4 text-sm ${
      error
        ? "bg-red-50 text-red-700"
        : "bg-green-50 text-green-800"
    }`}
  >
    <p>{message}</p>

    {bookingSuccessful && (
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href="/client-dashboard/appointments"
          className="rounded-lg bg-[#680105] px-4 py-2 font-semibold text-white hover:bg-[#4f0004]"
        >
          View My Appointments
        </Link>

        <Link
          href="/client-dashboard/payments"
          className="rounded-lg border border-[#680105] px-4 py-2 font-semibold text-[#680105] hover:bg-[#FCEFDE]"
        >
          Go to Payments
        </Link>
      </div>
    )}
  </div>
)}

        <button
          type="submit"
          aria-busy={booking}
          disabled={!serviceId || !date || !time || booking}
          className="w-full rounded-lg bg-[#680105] px-6 py-3 font-semibold text-white transition hover:bg-[#4f0004] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {booking ? "Reserving appointment..." : "Reserve Appointment"}
        </button>
      </form>
    </section>
  );
}
