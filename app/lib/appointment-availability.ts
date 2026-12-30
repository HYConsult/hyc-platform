
import prisma from "@/app/lib/prisma";
import {
  BOOKING_NOTICE_HOURS,
  MAX_COUPLES_APPOINTMENTS_PER_DAY,
  WEEKDAY_SLOTS,
} from "@/app/lib/appointment-schedule";

const COUPLES_SERVICE_SLUG =
  "couples-genetic-education-and-counselling";

const ACTIVE_STATUSES = ["PENDING", "CONFIRMED"] as const;

export async function getAvailableSlots(
  date: string,
  serviceId: string
): Promise<string[]> {
  // Validate the requested date.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return [];
  }

  const calendarDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(calendarDate.getTime()) ||
    calendarDate.toISOString().slice(0, 10) !== date
  ) {
    return [];
  }

  // Check the weekday using the Lagos calendar date.
  const weekday = calendarDate.getUTCDay();
  const availableTimes = WEEKDAY_SLOTS[weekday];

  if (!availableTimes) {
    return [];
  }

  // Find the requested service.
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      isActive: true,
    },
  });

  if (!service || !service.durationMinutes) {
    return [];
  }

  // Lagos uses UTC+1.
  const dayStart = new Date(`${date}T00:00:00+01:00`);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  // Retrieve existing pending and confirmed appointments.
  const existingAppointments = await prisma.appointment.findMany({
    where: {
      scheduledAt: {
        gte: dayStart,
        lt: dayEnd,
      },
      status: {
        in: [...ACTIVE_STATUSES],
      },
    },
    include: {
      service: {
        select: {
          slug: true,
        },
      },
    },
  });

  // Enforce one couples' appointment per day.
  if (service.slug === COUPLES_SERVICE_SLUG) {
    const couplesAppointments = existingAppointments.filter(
      (appointment) =>
        appointment.service.slug === COUPLES_SERVICE_SLUG
    );

    if (
      couplesAppointments.length >=
      MAX_COUPLES_APPOINTMENTS_PER_DAY
    ) {
      return [];
    }
  }

  const now = Date.now();
  const minimumBookingTime =
    now + BOOKING_NOTICE_HOURS * 60 * 60 * 1000;

  // Return only slots that meet the notice period
  // and do not overlap existing appointments.
  return availableTimes.filter((time) => {
    const slotStart = new Date(`${date}T${time}:00+01:00`);

    const slotEnd = new Date(
      slotStart.getTime() + service.durationMinutes! * 60 * 1000
    );

    if (slotStart.getTime() < minimumBookingTime) {
      return false;
    }

    const hasConflict = existingAppointments.some((appointment) => {
      const existingStart = appointment.scheduledAt;

      const existingEnd = new Date(
        existingStart.getTime() +
          appointment.durationMinutes * 60 * 1000
      );

      return slotStart < existingEnd && slotEnd > existingStart;
    });

    return !hasConflict;
  });
}
