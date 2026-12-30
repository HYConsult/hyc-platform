
import { NextRequest, NextResponse } from "next/server";
import argon2 from "argon2";
import prisma from "../../lib/prisma";
import { createSession } from "../../lib/auth";
import { checkRateLimit } from "../../lib/rate-limit";

async function failedLoginResponse(
  identifier: string,
  ipAddress?: string
) {
  const rateLimit = await checkRateLimit(
    `login:${identifier.toLowerCase()}:${ipAddress ?? "unknown"}`,
    10,
    15 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many failed sign-in attempts. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "Invalid email address, username or password.",
    },
    { status: 401 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const ipAddress = request.headers
  .get("x-vercel-forwarded-for")
  ?.split(",")[0]
  ?.trim();
    const body = await request.json();

    const identifier =
      typeof body.identifier === "string"
        ? body.identifier.trim()
        : typeof body.email === "string"
          ? body.email.trim()
          : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your email address or username and password.",
        },
        { status: 400 }
      );
    }

if (ipAddress) {
  const ipRateLimit = await checkRateLimit(
    `login-ip:${ipAddress}`,
    30,
    15 * 60 * 1000
  );

  if (!ipRateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many sign-in attempts from this network. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(ipRateLimit.retryAfterSeconds),
        },
      }
    );
  }
}
    const isEmail = identifier.includes("@");

    const user = await prisma.user.findFirst({
      where: isEmail
        ? {
            email: {
              equals: identifier,
              mode: "insensitive",
            },
          }
        : {
            username: identifier.toLowerCase(),
          },
    });

    if (!user || user.role !== "CLIENT") {
  return failedLoginResponse(identifier, ipAddress);
}

    const passwordIsValid = await argon2.verify(
      user.passwordHash,
      password
    );

    if (!passwordIsValid) {
  return failedLoginResponse(identifier, ipAddress);
}

    if (!user.emailVerifiedAt || !user.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Please verify your email address before signing in.",
        },
        { status: 403 }
      );
    }

    await createSession(user.id, user.role);

    return NextResponse.json(
      {
        success: true,
        message: "You have signed in successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("HYC login failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We could not complete your sign in. Please try again.",
      },
      { status: 500 }
    );
  }
}
