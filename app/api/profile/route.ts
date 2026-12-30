
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../lib/prisma";
import { getSession } from "../../lib/auth";

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || session.role !== "CLIENT") {
      return NextResponse.json(
        { success: false, message: "Please sign in to update your profile." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const rawUsername =
      typeof body.username === "string" ? body.username.trim() : "";

    if (!phone) {
      return NextResponse.json(
        { success: false, message: "Please enter your phone number." },
        { status: 400 }
      );
    }

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
  return NextResponse.json(
    {
      success: false,
      message: "Please enter a valid phone number with country code, e.g. +2348012345678.",
    },
    { status: 400 }
  );
}

    if (
      rawUsername &&
      !/^[a-zA-Z0-9_.]{3,20}$/.test(rawUsername)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Username must be 3–20 characters and contain only letters, numbers, underscores or periods.",
        },
        { status: 400 }
      );
    }

    const username = rawUsername
      ? rawUsername.toLowerCase()
      : null;

    const currentUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        role: true,
        isActive: true,
        emailVerifiedAt: true,
      },
    });

    if (
      !currentUser ||
      currentUser.role !== "CLIENT" ||
      !currentUser.isActive ||
      !currentUser.emailVerifiedAt
    ) {
      return NextResponse.json(
        { success: false, message: "Your account cannot be updated." },
        { status: 403 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.userId },
      data: {
        phone,
        username,
      },
      select: {
        phone: true,
        username: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your profile has been updated successfully.",
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "That username is already taken. Please choose another.",
        },
        { status: 409 }
      );
    }

    console.error("HYC profile update failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We could not update your profile. Please try again.",
      },
      { status: 500 }
    );
  }
}
