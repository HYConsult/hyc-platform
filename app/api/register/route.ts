
import { NextRequest, NextResponse } from "next/server";
import argon2 from "argon2";
import prisma from "../../lib/prisma";
import { sendVerificationEmail } from "../../lib/email";
import { randomBytes, createHash } from "node:crypto";
import { checkRateLimit } from "../../lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ipAddress = request.headers
  .get("x-vercel-forwarded-for")
  ?.split(",")[0]
  ?.trim();
    const body = await request.json();

    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    // Validate required fields
    if (!fullName || !email || !phone || !password) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }
if (ipAddress) {
  const rateLimit = await checkRateLimit(
    `register-ip:${ipAddress}`,
    5,
    60 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many registration attempts. Please try again later.",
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
    if (fullName.length < 2 || fullName.length > 100) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid full name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // International phone number in E.164 format
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid international phone number." },
        { status: 400 }
      );
    }

    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { success: false, message: "Your password must contain 6–128 characters." },
        { status: 400 }
      );
    }

    // Hash the password before storing it
    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });
    // Generate a secure email verification token
const verificationToken = randomBytes(32).toString("hex");

const tokenHash = createHash("sha256")
  .update(verificationToken)
  .digest("hex");

const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    // Create the account and verification token together
await prisma.$transaction(async (transaction) => {
  await transaction.user.create({
    data: {
      fullName,
      email,
      phone,
      passwordHash,
      role: "CLIENT",
      isActive: false,
    },
  });

  await transaction.emailVerificationToken.create({
    data: {
      tokenHash,
      email,
      expiresAt,
    },
  });
});

// Build the verification URL
const appUrl = process.env.APP_URL;

if (!appUrl) {
  throw new Error("APP_URL is not configured.");
}

const verificationUrl = new URL("/verify-email", appUrl);

verificationUrl.searchParams.set("token", verificationToken);

// Send the verification email after the transaction commits
try {
  await sendVerificationEmail({
    email,
    fullName,
    verificationUrl: verificationUrl.toString(),
  });
} catch (error) {
  console.error("HYC verification email could not be sent:", error);

  return NextResponse.json(
    {
      success: false,
      message:
        "Your account was created, but we could not send the verification email. Please try requesting another verification email.",
    },
    { status: 502 }
  );
}

    return NextResponse.json(
      {
        success: true,
        message: "Done! Verify your email to complete registration.",
      },
      { status: 201 }
    );
  } catch (error) {
    // Avoid exposing database or personal information
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "We could not complete registration with those details. Please check your information or contact HYC.",
        },
        { status: 409 }
      );
    }

    console.error("Client registration failed:", error);

    return NextResponse.json(
      { success: false, message: "Registration could not be completed. Please try again." },
      { status: 500 }
    );
  }
}
