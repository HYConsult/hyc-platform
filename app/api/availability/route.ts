
import { connection, NextResponse } from "next/server";
import { getSession } from "@/app/lib/auth";
import prisma from "@/app/lib/prisma";
import { getAvailableSlots } from "@/app/lib/appointment-availability";

export async function GET(request: Request) {
  await connection();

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

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const serviceId = searchParams.get("serviceId");

    if (!date || !serviceId) {
      return NextResponse.json(
        { success: false, message: "Date and service are required." },
        { status: 400 }
      );
    }

    const slots = await getAvailableSlots(date, serviceId);

    return NextResponse.json(
      { success: true, slots },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Availability lookup failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to check availability." },
      { status: 500 }
    );
  }
}
