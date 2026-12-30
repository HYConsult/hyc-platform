
import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import prisma from "../../lib/prisma";
import { sendVerificationEmail } from "../../lib/email";
import { checkRateLimit } from "../../lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
   const genericMessage =
      "If your account needs verification, a new verification email will be sent shortly.";
    const ipAddress = request.headers
  .get("x-vercel-forwarded-for")
  ?.split(",")[0]
  ?.trim();
    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim() : "";

    if (
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (ipAddress) {
  const rateLimit = await checkRateLimit(
    `resend-verification-ip:${ipAddress}`,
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
      },
    });

    // Do not reveal whether an account exists or is already verified.
    if (!user || user.isActive || user.emailVerifiedAt) {
      return NextResponse.json({
        success: true,
        message: genericMessage,
      });
    }

    // Prevent repeated requests within 60 seconds.
    const existingToken =
      await prisma.emailVerificationToken.findFirst({
        where: { email: user.email },
        orderBy: { createdAt: "desc" },
      });

    if (
      existingToken &&
      Date.now() - existingToken.createdAt.getTime() < 60 * 1000
    ) {
      return NextResponse.json({
        success: true,
        message: genericMessage,
      });
    }

    const verificationToken = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    // Replace any previous verification token.
    await prisma.$transaction(async (transaction) => {
      await transaction.emailVerificationToken.deleteMany({
        where: { email: user.email },
      });

      await transaction.emailVerificationToken.create({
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

const verificationUrl = new URL("/verify-email", appUrl);

    verificationUrl.searchParams.set("token", verificationToken);

    try {
      await sendVerificationEmail({
        email: user.email,
        fullName: user.fullName,
        verificationUrl: verificationUrl.toString(),
      });
    } catch (error) {
      console.error(
        "HYC resend verification email failed:",
        error
      );

      await prisma.emailVerificationToken.deleteMany({
        where: { tokenHash },
      });
    }

    return NextResponse.json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error("Resend verification request failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We could not process your request. Please try again.",
      },
      { status: 500 }
    );
  }
}
