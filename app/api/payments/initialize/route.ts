
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
async function verifyPaystackTransaction(
  reference: string,
  secretKey: string
) {
  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return { response, data };
  } catch {
    return null;
  }
}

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

    // 2. Read and validate the appointment ID
    const body = await request.json();

    const appointmentId =
      typeof body.appointmentId === "string"
        ? body.appointmentId.trim()
        : "";

    if (!appointmentId) {
      return NextResponse.json(
        { success: false, message: "Appointment ID is required." },
        { status: 400 }
      );
    }

    // 3. Confirm the client account is active and verified
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        isActive: true,
        emailVerifiedAt: true,
        role: true,
      },
    });

    if (
      !user ||
      user.role !== "CLIENT" ||
      !user.isActive ||
      !user.emailVerifiedAt
    ) {
      return NextResponse.json(
        { success: false, message: "Your account is not eligible for payment." },
        { status: 403 }
      );
    }

    // 4. Confirm appointment ownership
    const appointment = await prisma.appointment.findFirst({
      where: {
        id: appointmentId,
        clientId: user.id,
      },
      include: {
        payments: true,
      },
    });

    if (!appointment) {
      return NextResponse.json(
        { success: false, message: "Appointment not found." },
        { status: 404 }
      );
    }

    if (appointment.status === "CANCELLED") {
      return NextResponse.json(
        { success: false, message: "This appointment cannot be paid for." },
        { status: 400 }
      );
    }

    // 5. Calculate the outstanding balance
    const amountPaid = appointment.payments
      .filter((payment) => payment.status === "SUCCESSFUL")
      .reduce((total, payment) => total + payment.amount, 0);

    const outstandingBalance = appointment.price - amountPaid;

    if (outstandingBalance <= 0) {
      return NextResponse.json(
        { success: false, message: "No outstanding balance remains." },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(outstandingBalance) ||
      outstandingBalance <= 0 ||
      appointment.currency !== "NGN"
    ) {
      return NextResponse.json(
        { success: false, message: "This payment amount or currency is not supported." },
        { status: 400 }
      );
    }

    // 6. Check Paystack configuration
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    const callbackUrl = process.env.PAYSTACK_CALLBACK_URL;

    if (!secretKey || !callbackUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "Online payments are not yet available. Please try again later.",
        },
        { status: 503 }
      );
    }
// Check for an existing pending payment before creating another.
const existingPendingPayment = appointment.payments
  .filter(
    (p) =>
      p.provider === "PAYSTACK" &&
      p.status === "PENDING"
  )
  .sort(
    (a, b) =>
      b.createdAt.getTime() - a.createdAt.getTime()
  )[0];

if (existingPendingPayment) {
  const verificationResult = await verifyPaystackTransaction(
  existingPendingPayment.reference,
  secretKey
);

if (!verificationResult) {
  return NextResponse.json(
    {
      success: false,
      message: "We could not check your earlier payment. Please try again shortly.",
    },
    { status: 503 }
  );
}

const verificationResponse = verificationResult.response;
const verificationData = verificationResult.data;

  const transaction = verificationData.data;

  if (
    !verificationResponse.ok ||
    verificationData.status !== true ||
    transaction?.reference !== existingPendingPayment.reference ||
    transaction?.amount !== existingPendingPayment.amount * 100 ||
    transaction?.currency !== existingPendingPayment.currency
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "An earlier payment is being checked. Please try again shortly.",
      },
      { status: 409 }
    );
  }

 if (transaction.status === "success") {
  if (!Number.isSafeInteger(transaction.id) || transaction.id <= 0) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to confirm the earlier payment.",
      },
      { status: 409 }
    );
  }

  const channel = transaction.channel;

  const method =
    channel === "card"
      ? "CARD"
      : channel === "bank_transfer"
        ? "BANK_TRANSFER"
        : null;

  await prisma.payment.updateMany({
    where: {
      id: existingPendingPayment.id,
      status: "PENDING",
      OR: [
        { providerTransactionId: null },
        { providerTransactionId: transaction.id },
      ],
    },
    data: {
      status: "SUCCESSFUL",
      providerTransactionId: transaction.id,
      method,
      paidAt: transaction.paid_at
        ? new Date(transaction.paid_at)
        : new Date(),
    },
  });

  const updatedPayment = await prisma.payment.findUnique({
    where: { id: existingPendingPayment.id },
  });

  if (
    !updatedPayment ||
    updatedPayment.status !== "SUCCESSFUL" ||
    updatedPayment.providerTransactionId !== transaction.id
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Payment confirmation requires further review.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Your earlier payment was successfully confirmed.",
    status: "SUCCESSFUL",
  });
}

if (
  transaction.status === "failed" ||
  transaction.status === "abandoned"
) {
  await prisma.payment.updateMany({
    where: {
      id: existingPendingPayment.id,
      status: "PENDING",
    },
    data: {
      status:
        transaction.status === "failed"
          ? "FAILED"
          : "ABANDONED",
    },
  });
} else if (
  ["ongoing", "pending", "processing"].includes(
    transaction.status
  )
) {
  if (existingPendingPayment.authorizationUrl) {
    return NextResponse.json({
      success: true,
      message: "Your earlier payment is still available.",
      authorizationUrl: existingPendingPayment.authorizationUrl,
      reference: existingPendingPayment.reference,
      status: "PENDING",
    });
  }

  return NextResponse.json(
    {
      success: false,
      message: "Your earlier payment is still being processed. Please check its status before trying again.",
    },
    { status: 409 }
  );
} else {
  return NextResponse.json(
    {
      success: false,
      message: "Unable to confirm the status of your earlier payment. Please contact support before trying again.",
    },
    { status: 409 }
  );
}
}

    // 7. Generate a unique payment reference
    const reference = `HYC-${randomUUID()}`;

    // 8. Create a pending payment record
    const payment = await prisma.payment.create({
      data: {
        appointmentId: appointment.id,
        amount: outstandingBalance,
        currency: appointment.currency,
        reference,
        provider: "PAYSTACK",
        status: "PENDING",
      },
    });

    // 9. Initialize the transaction with Paystack
    let paystackResponse: Response | null = null;

try {
  paystackResponse = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: user.email,
        amount: outstandingBalance * 100,
        currency: appointment.currency,
        reference,
        callback_url: callbackUrl,
        metadata: {
          paymentId: payment.id,
          appointmentId: appointment.id,
        },
      }),
      cache: "no-store",
    }
  );
} catch {
  // We will reconcile the payment status in the next step.
}

    let paystackData: any = null;

if (paystackResponse) {
  try {
    paystackData = await paystackResponse.json();
  } catch {
    // Handle an unreadable response through transaction verification.
  }
}

    if (
  !paystackResponse ||
!paystackResponse.ok ||
  paystackData?.status !== true ||
  !paystackData?.data?.authorization_url ||
paystackData?.data?.reference !== reference
) {
  // Verify the transaction before changing its status.
 const verificationResult = await verifyPaystackTransaction(
  reference,
  secretKey
);

if (!verificationResult) {
  return NextResponse.json(
    {
      success: false,
      message: "We could not confirm the payment initialization. Your payment remains pending while its status is checked. Please try again shortly.",
    },
    { status: 503 }
  );
}

const verificationResponse = verificationResult.response;
const verificationData = verificationResult.data;

  const transaction = verificationData.data;

  if (
    verificationResponse.ok &&
    verificationData.status === true &&
    transaction?.reference === reference &&
    transaction?.amount === outstandingBalance * 100 &&
    transaction?.currency === appointment.currency
  ) {
    if (transaction.status === "success") {
      if (!Number.isSafeInteger(transaction.id) || transaction.id <= 0) {
        return NextResponse.json(
          {
            success: false,
            message: "Payment confirmation requires further review.",
          },
          { status: 409 }
        );
      }

      const channel = transaction.channel;

      const method =
        channel === "card"
          ? "CARD"
          : channel === "bank_transfer"
            ? "BANK_TRANSFER"
            : null;

      await prisma.payment.updateMany({
        where: {
          id: payment.id,
          status: "PENDING",
          OR: [
            { providerTransactionId: null },
            { providerTransactionId: transaction.id },
          ],
        },
        data: {
          status: "SUCCESSFUL",
          providerTransactionId: transaction.id,
          method,
          paidAt: transaction.paid_at
            ? new Date(transaction.paid_at)
            : new Date(),
        },
      });

      const confirmedPayment = await prisma.payment.findUnique({
        where: { id: payment.id },
      });

      if (
        confirmedPayment?.status === "SUCCESSFUL" &&
        confirmedPayment.providerTransactionId === transaction.id
      ) {
        return NextResponse.json({
          success: true,
          message: "Your payment was successfully confirmed.",
          status: "SUCCESSFUL",
        });
      }

      return NextResponse.json(
        {
          success: false,
          message: "Payment confirmation requires further review.",
        },
        { status: 409 }
      );
    }

    if (
      transaction.status === "failed" ||
      transaction.status === "abandoned"
    ) {
     const failureUpdate = await prisma.payment.updateMany({
  where: {
    id: payment.id,
    status: "PENDING",
  },
  data: {
    status:
      transaction.status === "failed"
        ? "FAILED"
        : "ABANDONED",
  },
});

const latestPayment = await prisma.payment.findUnique({
  where: { id: existingPendingPayment.id },
});

if (latestPayment?.status === "SUCCESSFUL") {
  return NextResponse.json({
    success: true,
    message: "Your payment was successfully confirmed.",
    status: "SUCCESSFUL",
  });
}

      return NextResponse.json(
        {
          success: false,
          message: "The payment transaction was not successful.",
        },
        { status: 502 }
      );
    }
  }

  return NextResponse.json(
    {
      success: false,
      message: "We could not confirm the payment initialization. Your payment remains pending while its status is checked. Please do not start another payment yet.",
    },
    { status: 409 }
  );
}
const authorizationUpdate = await prisma.payment.updateMany({
  where: {
    id: payment.id,
    status: "PENDING",
  },
  data: {
    authorizationUrl: paystackData.data.authorization_url,
  },
});

if (authorizationUpdate.count !== 1) {
  return NextResponse.json(
    {
      success: false,
      message: "Your payment status has changed. Please refresh your payment history.",
    },
    { status: 409 }
  );
}
    // 10. Return the Paystack checkout URL
    return NextResponse.json({
      success: true,
      authorizationUrl: paystackData.data.authorization_url,
      reference,
    });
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
        message: "A payment request is already being processed. Please refresh your payment history and try again.",
      },
      { status: 409 }
    );
  }

  console.error("Payment initialization error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "Unable to initialize payment. Please try again shortly.",
    },
    { status: 500 }
  );
}
}