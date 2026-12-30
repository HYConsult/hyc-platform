
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import prisma from "../../lib/prisma";
import { connection } from "next/server";

export async function POST(request: NextRequest) {
  await connection();

  try {
    const body = await request.json();
    const token = typeof body.token === "string" ? body.token : "";

    // Check that a valid token was supplied
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        { success: false, message: "Invalid verification link." },
        { status: 400 }
      );
    }

    // Hash the supplied token before searching the database
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const verificationRecord =
      await prisma.emailVerificationToken.findUnique({
        where: { tokenHash },
      });

    if (!verificationRecord) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This verification link is invalid or has already been used.",
        },
        { status: 400 }
      );
    }

    // Check whether the token has expired
    if (verificationRecord.expiresAt <= new Date()) {
      await prisma.emailVerificationToken.delete({
        where: { tokenHash },
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "This verification link has expired. Please request a new verification email.",
        },
        { status: 410 }
      );
    }

    // Activate the account and consume the token together
    await prisma.$transaction(async (transaction) => {
      const result = await transaction.user.updateMany({
        where: {
          email: verificationRecord.email,
          role: "CLIENT",
          isActive: false,
          emailVerifiedAt: null,
        },
        data: {
          isActive: true,
          emailVerifiedAt: new Date(),
        },
      });

      if (result.count !== 1) {
        throw new Error("Email verification could not be completed.");
      }

      await transaction.emailVerificationToken.delete({
        where: { tokenHash },
      });
    });

    return NextResponse.json({
      success: true,
      message:
        "Your email has been verified successfully. Your account is now active.",
    });
  } catch (error) {
    console.error("Email verification failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We could not verify your email. Please try again.",
      },
      { status: 500 }
    );
  }
}
