
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

type SendVerificationEmailParams = {
  email: string;
  fullName: string;
  verificationUrl: string;
};

export async function sendVerificationEmail({
  email,
  fullName,
  verificationUrl,
}: SendVerificationEmailParams) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const { data, error } = await resend.emails.send({
    from: "H.Y.Consult LTD <noreply@healthyyouconsult.com>",
    to: [email],
    subject: "Verify your HYC account",
    html: `
      <div style="font-family: Arial, sans-serif; color: #292524; max-width: 600px; margin: auto; padding: 24px;">
        <h2 style="color: #680105;">Welcome to Healthy You Consult!</h2>

        <p>Hello ${escapeHtml(fullName)},</p>

        <p>Thank you for registering with HYC.</p>

        <p>Please verify your email address by clicking the button below:</p>

        <p style="margin: 30px 0;">
          <a
            href="${verificationUrl}"
            style="background-color: #680105; color: #ffffff; padding: 14px 24px; text-decoration: none; border-radius: 6px;"
          >
            Verify My Email
          </a>
        </p>

        <p>This verification link expires in 30 minutes.</p>

        <p>If you did not create an HYC account, you can ignore this email.</p>

        <p>Warm regards,<br />
        Healthy You Consult<br />
        Knowledge for Today. Confidence for Tomorrow.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error(`Email delivery failed: ${error.message}`);
  }

  return data;
}

type SendPasswordResetEmailParams = {
  email: string;
  fullName: string;
  resetUrl: string;
};

export async function sendPasswordResetEmail({
  email,
  fullName,
  resetUrl,
}: SendPasswordResetEmailParams) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const safeName = escapeHtml(fullName);

  const { data, error } = await resend.emails.send({
    from: "H.Y.Consult LTD <noreply@healthyyouconsult.com>",
    to: [email],
    subject: "Reset your HYC account password",
    html: `
      <div style="font-family: Arial, sans-serif; color: #292524; max-width: 600px; margin: auto; padding: 24px;">
        <h2 style="color: #680105;">Password Reset Request</h2>
        <p>Hello ${safeName},</p>
        <p>We received a request to reset the password for your Healthy You Consult account.</p>
        <p>Click the button below to choose a new password:</p>
        <p style="margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #680105; color: #ffffff; padding: 14px 24px; text-decoration: none; border-radius: 6px;">Reset My Password</a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request a password reset, you can ignore this email. Your password will remain unchanged.</p>
        <p>Warm regards,<br />H.Y.Consult LTD<br />Knowledge for Today. Confidence for Tomorrow.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error(`Email delivery failed: ${error.message}`);
  }

  return data;
}
