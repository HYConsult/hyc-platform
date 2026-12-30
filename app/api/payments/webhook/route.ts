
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";

export async function POST(request: NextRequest) {
  try {

    // 1. Load Paystack credentials
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

const webhookSecrets = [
  process.env.PAYSTACK_WEBHOOK_SECRET,
  process.env.PAYSTACK_WEBHOOK_SECRET_PREVIOUS,
].filter((secret): secret is string => Boolean(secret));

    if (!secretKey && webhookSecrets.length === 0) {
      return NextResponse.json(
        { success: false, message: "Payment webhook is not configured." },
        { status: 503 }
      );
    }

    // 2. Read the original request body
    const rawBody = await request.text();

    const newSignatureHeader = request.headers.get("paystack-signature");

    if (newSignatureHeader) {
      // 3. Verify the newer Paystack-Signature header
      if (webhookSecrets.length === 0) {
        return NextResponse.json(
          { success: false, message: "Webhook signing secret is not configured." },
          { status: 503 }
        );
      }

      let timestamp: string | null = null;

      const signatures: string[] = [];

      for (const part of newSignatureHeader.split(",")) {
        const separatorIndex = part.indexOf("=");

        if (separatorIndex === -1) continue;

        const key = part.slice(0, separatorIndex).trim();
        const value = part.slice(separatorIndex + 1).trim();

        if (key === "t") {
          if (timestamp !== null || !/^\d+$/.test(value)) {
            return NextResponse.json(
              { success: false, message: "Invalid webhook timestamp." },
              { status: 401 }
            );
          }

          timestamp = value;
        }

        if (key === "v1") {
          const colonIndex = value.indexOf(":");

          if (colonIndex === -1) continue;

          const keyId = value.slice(0, colonIndex);
          const signatureValue = value.slice(colonIndex + 1);

          if (
            /^whk_[a-zA-Z0-9_-]+$/.test(keyId) &&
            /^[a-f0-9]{128}$/i.test(signatureValue)
          ) {
            signatures.push(signatureValue);
          }
        }
      }

      const timestampNumber = timestamp === null ? NaN : Number(timestamp);

      if (
        !timestamp ||
        !Number.isSafeInteger(timestampNumber) ||
        signatures.length === 0 ||
        Math.abs(Math.floor(Date.now() / 1000) - timestampNumber) > 300
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid or expired webhook signature." },
          { status: 401 }
        );
      }


      const validSignature = signatures.some((signatureValue) => {
        const receivedSignature = Buffer.from(signatureValue, "hex");

        return webhookSecrets.some((webhookSecret) => {
          const expectedSignature = createHmac("sha512", webhookSecret)
            .update(`${timestamp}.${rawBody}`)
            .digest();

          return (
            receivedSignature.length === expectedSignature.length &&
            timingSafeEqual(expectedSignature, receivedSignature)
          );
        });
      });

      if (!validSignature) {
        return NextResponse.json(
          { success: false, message: "Webhook signature verification failed." },
          { status: 401 }
        );
      }

    } else {
      // 4. Fall back to the legacy signature header
      const signature = request.headers.get("x-paystack-signature");

      if (!secretKey) {
        return NextResponse.json(
          { success: false, message: "Legacy webhook verification is not configured." },
          { status: 503 }
        );
      }

      if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) {
        return NextResponse.json(
          { success: false, message: "Invalid webhook signature." },
          { status: 401 }
        );
      }

      const expectedSignature = createHmac("sha512", secretKey)
        .update(rawBody)
        .digest();

      const receivedSignature = Buffer.from(signature, "hex");

      if (!timingSafeEqual(expectedSignature, receivedSignature)) {
        return NextResponse.json(
          { success: false, message: "Webhook signature verification failed." },
          { status: 401 }
        );
      }
    }


    // 4. Parse the verified event
    const event = JSON.parse(rawBody);

    // Acknowledge events HYC does not process
    if (event.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const transaction = event.data;


if (
  !transaction ||
  transaction.status !== "success" ||
  typeof transaction.reference !== "string" ||
  transaction.reference.trim() === "" ||
  !Number.isSafeInteger(transaction.amount) ||
  transaction.amount <= 0 ||
  typeof transaction.currency !== "string" ||
  transaction.currency.trim() === "" ||
  !Number.isSafeInteger(transaction.id) ||
  transaction.id <= 0
) {
  return NextResponse.json(
    { success: false, message: "Invalid transaction data." },
    { status: 400 }
  );
}


    // 5. Find the matching HYC payment
    const payment = await prisma.payment.findFirst({
  where: {
    reference: transaction.reference,
    provider: "PAYSTACK",
  },
});

    if (!payment) {
      console.error(
        "Paystack webhook: payment reference not found.",
        transaction.reference
      );

      // Acknowledge to avoid repeated notifications for unknown references.
      return NextResponse.json({ received: true });
    }

    // 6. Match the amount and currency
    if (
      transaction.amount !== payment.amount * 100 ||
      transaction.currency !== payment.currency
    ) {
      console.error(
        "Paystack webhook: transaction details do not match.",
        transaction.reference
      );

      return NextResponse.json(
        { success: false, message: "Transaction details do not match." },
        { status: 400 }
      );
    }

    // 7. Protect already refunded payments
    if (payment.status === "REFUNDED") {
      return NextResponse.json({ received: true });
    }

    // 8. Make repeated successful notifications idempotent

// 8. Determine the payment method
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

// 9. Update only if the transaction ID is not already conflicting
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
    providerTransactionId: transactionId,
    ...(method ? { method } : {}),
  },
});

// 10. Confirm the final payment record
const updatedPayment = await prisma.payment.findUnique({
  where: { id: payment.id },
});

if (
  !updatedPayment ||
  updatedPayment.status !== "SUCCESSFUL" ||
  updatedPayment.providerTransactionId !== transactionId
) {
  return NextResponse.json(
    { success: false, message: "Payment transaction record conflict." },
    { status: 409 }
  );
}

return NextResponse.json({
  received: true,
  success: true,
});

  } catch (error) {
    console.error("Payment webhook error:", error);

    return NextResponse.json(
      { success: false, message: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
