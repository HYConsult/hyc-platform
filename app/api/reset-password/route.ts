import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import argon2 from "argon2";
import prisma from "../../lib/prisma";
import { checkRateLimit } from "../../lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ipAddress = request.headers
  .get("x-vercel-forwarded-for")
  ?.split(",")[0]
  ?.trim();
  if (ipAddress) {
  const rateLimit = await checkRateLimit(
    `reset-password-ip:${ipAddress}`,
    10,
    60 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many password-reset attempts. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }
}
    const body = await request.json();

    const token =
      typeof body.token === "string" ? body.token : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        {
          success: false,
          message: "This password-reset link is invalid or has expired.",
        },
        { status: 400 }
      );
    }

    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        {
          success: false,
          message: "Your password must contain between 6 and 128 characters.",
        },
        { status: 400 }
      );
    }

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const result = await prisma.$transaction(async (transaction) => {
      const resetRecord =
        await transaction.passwordResetToken.findUnique({
          where: { tokenHash },
        });

      if (!resetRecord || resetRecord.expiresAt <= new Date()) {
        return "invalid";
      }

      const user = await transaction.user.findFirst({
        where: {
          email: resetRecord.email,
          role: "CLIENT",
          isActive: true,
          emailVerifiedAt: { not: null },
        },
      });

      if (!user) {
        return "invalid";
      }

      const passwordHash = await argon2.hash(password);

      await transaction.user.update({
  where: { id: user.id },
  data: {
    passwordHash,
    sessionVersion: { increment: 1 },
  },
});

      const consumedToken =
        await transaction.passwordResetToken.deleteMany({
          where: {
            tokenHash,
            email: user.email,
          },
        });

      if (consumedToken.count !== 1) {
        throw new Error("RESET_TOKEN_ALREADY_USED");
      }

      await transaction.passwordResetToken.deleteMany({
        where: { email: user.email },
      });

      return "success";
    });

    if (result !== "success") {
      return NextResponse.json(
        {
          success: false,
          message: "This password-reset link is invalid or has expired.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Your password has been reset successfully. You can now sign in with your new password.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("HYC password reset failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We could not reset your password. Please try again.",
      },
      { status: 500 }
    );
  }
}