
import { NextResponse } from "next/server";
import { deleteSession } from "../../lib/auth";
import { getSession } from "../../lib/auth";
import prisma from "../../lib/prisma";

export async function POST() {
  try {
    const session = await getSession();

if (session) {
  await prisma.user.update({
    where: { id: session.userId },
    data: {
      sessionVersion: { increment: 1 },
    },
  });
}

await deleteSession();

    return NextResponse.json(
      {
        success: true,
        message: "You have signed out successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("HYC logout failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We could not complete your sign out. Please try again.",
      },
      { status: 500 }
    );
  }
}
