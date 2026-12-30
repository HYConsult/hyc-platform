
import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import prisma from "../../lib/prisma";
import { sendPasswordResetEmail } from "../../lib/email";
import { checkRateLimit } from "../../lib/rate-limit";

export async function POST(request: NextRequest) {
  const genericMessage =
    "If an eligible account exists with that email address, a password-reset link will be sent shortly.";

  try {
    const ipAddress = request.headers
  .get("x-vercel-forwarded-for")
  ?.split(",")[0]
  ?.trim();
    const body = await request.json();

    const email =
      typeof body.email === "string" ? body.email.trim() : "";

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }
    if (ipAddress) {
  const rateLimit = await checkRateLimit(
    `forgot-password-ip:${ipAddress}`,
    10,
    60 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: true,
        message: genericMessage,
      },
      {
        status: 200,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }
}

    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
        role: "CLIENT",
        isActive: true,
        emailVerifiedAt: { not: null },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: true, message: genericMessage },
        { status: 200 }
      );
    }

    const recentToken = await prisma.passwordResetToken.findFirst({
      where: {
        email: user.email,
        createdAt: {
          gt: new Date(Date.now() - 60 * 1000),
        },
      },
    });

    if (recentToken) {
      return NextResponse.json(
        { success: true, message: genericMessage },
        { status: 200 }
      );
    }

    const resetToken = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await prisma.$transaction(async (transaction) => {
      await transaction.passwordResetToken.deleteMany({
        where: { email: user.email },
      });

      await transaction.passwordResetToken.create({
        data: {
          tokenHash,
          email: user.email,
          expiresAt,
        },
      });
    });

    const appUrl = process.env.APP_URL;

if (!appUrl) {
  throw new Error("APP_URL is not configured.");
}

const resetUrl = new URL("/reset-password", appUrl);
resetUrl.searchParams.set("token", resetToken);
    try {
      await sendPasswordResetEmail({
        email: user.email,
        fullName: user.fullName,
        resetUrl: resetUrl.toString(),
      });
    } catch (error) {
      console.error("HYC password-reset email failed:", error);

      await prisma.passwordResetToken.deleteMany({
        where: { tokenHash },
      });
    }

    return NextResponse.json(
      { success: true, message: genericMessage },
      { status: 200 }
    );
  } catch (error) {
    console.error("HYC forgot-password request failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We could not process your request. Please try again.",
      },
      { status: 500 }
    );
  }
}
