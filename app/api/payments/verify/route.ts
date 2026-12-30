
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate the client
    const session = await getSession();

    if (!session || session.role !== "CLIENT") {
      return NextResponse.json(
        { success: false, message: "Please sign in to continue." },
        { status: 401 }
      );
    }

    // 2. Validate the payment reference
    const body = await request.json();

    const reference =
      typeof body.reference === "string"
        ? body.reference.trim()
        : "";

    if (!reference) {
      return NextResponse.json(
        { success: false, message: "Payment reference is required." },
        { status: 400 }
      );
    }

    // 3. Confirm the client account is active and verified
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        role: true,
        isActive: true,
        emailVerifiedAt: true,
      },
    });

    if (
      !user ||
      user.role !== "CLIENT" ||
      !user.isActive ||
      !user.emailVerifiedAt
    ) {
      return NextResponse.json(
        { success: false, message: "Your account is not eligible for payment verification." },
        { status: 403 }
      );
    }

    // 4. Find the payment belonging to this client
    const payment = await prisma.payment.findFirst({
      where: {
  reference,
  provider: "PAYSTACK",
  appointment: {
    clientId: user.id,
  },
},
    });

    if (!payment) {
      return NextResponse.json(
        { success: false, message: "Payment record not found." },
        { status: 404 }
      );
    }

    // 5. Check Paystack configuration
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment verification is not yet available.",
        },
        { status: 503 }
      );
    }

    // 6. Verify the transaction directly with Paystack
    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || paystackData.status !== true || !paystackData.data) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to verify this transaction with Paystack.",
        },
        { status: 502 }
      );
    }

    const transaction = paystackData.data;

    // 7. Confirm the transaction details match HYC's payment record

if (
  transaction.reference !== payment.reference ||
  !Number.isSafeInteger(transaction.amount) ||
  transaction.amount <= 0 ||
  transaction.amount !== payment.amount * 100 ||
  transaction.currency !== payment.currency ||
  !Number.isSafeInteger(transaction.id) ||
  transaction.id <= 0
) {
  return NextResponse.json(
    {
      success: false,
      message: "The transaction details do not match our payment record.",
    },
    { status: 400 }
  );
}

// Protect refunded payments from being modified.
if (payment.status === "REFUNDED") {
  return NextResponse.json(
    {
      success: false,
      message: "This payment has been refunded and cannot be modified.",
    },
    { status: 409 }
  );
}
    // 8. Handle a successful transaction

if (transaction.status === "success") {
  if (!Number.isSafeInteger(transaction.id)) {
    return NextResponse.json(
      {
        success: false,
        message: "The payment cannot be verified with these transaction details.",
      },
      { status: 409 }
    );
  }

  const channel =
    typeof transaction.channel === "string"
      ? transaction.channel
      : "";

  const method =
    channel === "card"
      ? "CARD"
      : channel === "bank_transfer"
        ? "BANK_TRANSFER"
        : null;

  const paidAt =
    typeof transaction.paid_at === "string" &&
    !Number.isNaN(Date.parse(transaction.paid_at))
      ? new Date(transaction.paid_at)
      : new Date();

  const transactionId = String(transaction.id);

  await prisma.payment.updateMany({
    where: {
      id: payment.id,
      status: { not: "REFUNDED" },
      OR: [
        { providerTransactionId: null },
        { providerTransactionId: transactionId },
      ],
    },
    data: {
      status: "SUCCESSFUL",
      paidAt: payment.paidAt ?? paidAt,
      ...(method ? { method } : {}),
      providerTransactionId: transactionId,
    },
  });

  const updatedPayment = await prisma.payment.findUnique({
    where: { id: payment.id },
  });

  if (
    !updatedPayment ||
    updatedPayment.status !== "SUCCESSFUL" ||
    updatedPayment.providerTransactionId !== transactionId
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Payment verification conflicts with an existing transaction record.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Payment successfully verified.",
    paymentId: updatedPayment.id,
    status: updatedPayment.status,
  });
}


    // Record failed or abandoned transactions
    if (
      transaction.status === "failed" ||
      transaction.status === "abandoned"
    ) {
      if (payment.status !== "SUCCESSFUL") {
  await prisma.payment.updateMany({
    where: {
      id: payment.id,
      status: {
        notIn: ["SUCCESSFUL", "REFUNDED"],
      },
    },
    data: {
      status:
        transaction.status === "failed"
          ? "FAILED"
          : "ABANDONED",
    },
  });

  const updatedPayment = await prisma.payment.findUnique({
    where: { id: payment.id },
  });

  if (!updatedPayment) {
    return NextResponse.json(
      { success: false, message: "Payment record not found." },
      { status: 404 }
    );
  }

  if (
    updatedPayment.status === "SUCCESSFUL" ||
    updatedPayment.status === "REFUNDED"
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Payment status has changed. Please refresh and try again.",
        status: updatedPayment.status,
      },
      { status: 409 }
    );
  }

  return NextResponse.json({
    success: false,
    message: "The transaction was not successful.",
    status: updatedPayment.status,
  });
}

return NextResponse.json({
  success: true,
  message: "Payment was previously verified successfully.",
  status: payment.status,
});
    }
    // Keep transactions that are still pending
    return NextResponse.json(
      {
        success: false,
        message: "Your payment is still being processed. Please check again shortly.",
        status: "PENDING",
      },
      { status: 202 }
    );
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
