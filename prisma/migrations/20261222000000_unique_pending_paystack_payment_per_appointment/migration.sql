CREATE UNIQUE INDEX "Payment_one_pending_paystack_per_appointment"
ON "Payment" ("appointmentId")
WHERE "provider" = 'PAYSTACK' AND "status" = 'PENDING';