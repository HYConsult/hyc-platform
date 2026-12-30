
import { NextResponse } from "next/server";
import { getSession } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";
import {
  BOOKING_NOTICE_HOURS,
  MAX_COUPLES_APPOINTMENTS_PER_DAY,
  WEEKDAY_SLOTS,
} from "@/app/lib/appointment-schedule";

const COUPLES_SERVICE_SLUG =
  "couples-genetic-education-and-counselling";

const ACTIVE_STATUSES = ["PENDING", "CONFIRMED"] as const;

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "CLIENT") {
      return NextResponse.json(
        { success: false, message: "Please sign in to continue." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        isActive: true,
        emailVerifiedAt: true,
      },
    });

    if (!user || !user.isActive || !user.emailVerifiedAt) {
      return NextResponse.json(
        { success: false, message: "Your account is not eligible to book." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { serviceId, date, time } = body;

    if (
      typeof serviceId !== "string" ||
      typeof date !== "string" ||
      typeof time !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid booking details." },
        { status: 400 }
      );
    }

    const calendarDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(calendarDate.getTime()) ||
      calendarDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid appointment date." },
        { status: 400 }
      );
    }

    const weekday = calendarDate.getUTCDay();
    const allowedTimes = WEEKDAY_SLOTS[weekday];

    if (!allowedTimes || !allowedTimes.includes(time)) {
      return NextResponse.json(
        { success: false, message: "This appointment time is not available." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findFirst({
      where: {
        id: serviceId,
        isActive: true,
      },
    });

    if (!service || !service.durationMinutes) {
      return NextResponse.json(
        { success: false, message: "The selected service is unavailable." },
        { status: 404 }
      );
    }

    const scheduledAt = new Date(`${date}T${time}:00+01:00`);
    const minimumBookingTime =
      Date.now() + BOOKING_NOTICE_HOURS * 60 * 60 * 1000;

    if (scheduledAt.getTime() < minimumBookingTime) {
      return NextResponse.json(
        { success: false, message: "Bookings require at least 24 hours' notice." },
        { status: 400 }
      );
    }

    const dayStart = new Date(`${date}T00:00:00+01:00`);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const appointment = await prisma.$transaction(async (tx) => {
      // Serialize booking attempts for the same Lagos calendar day.
      await tx.$queryRaw`
        SELECT pg_advisory_xact_lock(0, hashtext(${date}))::text AS lock
`;

      const existingAppointments = await tx.appointment.findMany({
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
            select: { slug: true },
          },
        },
      });

      if (
        service.slug === COUPLES_SERVICE_SLUG &&
        existingAppointments.filter(
          (item) => item.service.slug === COUPLES_SERVICE_SLUG
        ).length >= MAX_COUPLES_APPOINTMENTS_PER_DAY
      ) {
        throw new Error("COUPLES_DAILY_LIMIT");
      }

      const requestedEnd = new Date(
        scheduledAt.getTime() + service.durationMinutes! * 60 * 1000
      );

      const hasConflict = existingAppointments.some((item) => {
        const existingEnd = new Date(
          item.scheduledAt.getTime() +
            item.durationMinutes * 60 * 1000
        );

        return scheduledAt < existingEnd && requestedEnd > item.scheduledAt;
      });

      if (hasConflict) {
        throw new Error("SLOT_UNAVAILABLE");
      }

      return tx.appointment.create({
        data: {
          clientId: session.userId,
          serviceId: service.id,
          scheduledAt,
          durationMinutes: service.durationMinutes!,
          price: service.price,
          currency: service.currency,
          status: "PENDING",
        },
      });
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your appointment has been reserved.",
        appointment: {
          id: appointment.id,
          scheduledAt: appointment.scheduledAt,
          status: appointment.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "COUPLES_DAILY_LIMIT"
    ) {
      return NextResponse.json(
        { success: false, message: "The daily couples' appointment limit has been reached." },
        { status: 409 }
      );
    }

    if (error instanceof Error && error.message === "SLOT_UNAVAILABLE") {
      return NextResponse.json(
        { success: false, message: "This time slot has just been booked. Please choose another." },
        { status: 409 }
      );
    }

    console.error("Appointment booking failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to complete your booking." },
      { status: 500 }
    );
  }
}
