import nodemailer, { type Transporter } from "nodemailer";
import { getAppUrl, isProduction, isSmtpConfigured } from "@/lib/env";
import { getSiteSettings } from "@/lib/settings/service";
import type { EmailSettings, SafeRegistration } from "@/lib/types";
import {
  appAvailabilityEmail,
  foundingMemberEmail,
  generalWaitlistEmail,
  launchAnnouncementEmail,
  verificationEmail,
  type EmailMessage,
} from "@/lib/email/templates";

let cachedTransporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (cachedTransporter !== undefined) return cachedTransporter;

  if (!isSmtpConfigured()) {
    cachedTransporter = null;
    return null;
  }

  const port = Number(process.env.SMTP_PORT || "587");
  const secure =
    process.env.SMTP_SECURE === "true" || process.env.SMTP_SECURE === "1" || port === 465;

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        }
      : undefined,
  });

  return cachedTransporter;
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function sendEmail(options: {
  to: string;
  message: EmailMessage;
  from?: EmailSettings;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  if (process.env.NODE_ENV === "test" || process.env.DISABLE_EMAIL === "true") {
    return { sent: false, skipped: true };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.warn(
      `[email] SMTP is not configured. Skipped "${sanitizeHeader(options.message.subject)}" to ${options.to}.`,
    );
    return { sent: false, skipped: true };
  }

  let from = options.from;
  if (!from) {
    try {
      from = (await getSiteSettings()).emailSettings;
    } catch {
      from = {
        fromName: process.env.EMAIL_FROM_NAME || "GLOWRATIO",
        fromAddress: process.env.EMAIL_FROM_ADDRESS || "hello@glow-ratio.vercel.app",
        replyTo: process.env.EMAIL_REPLY_TO || "",
      };
    }
  }

  try {
    await transporter.sendMail({
      from: `${sanitizeHeader(from.fromName || "GLOWRATIO")} <${from.fromAddress}>`,
      to: options.to,
      replyTo: from.replyTo ? sanitizeHeader(from.replyTo) : undefined,
      subject: sanitizeHeader(options.message.subject),
      html: options.message.html,
      text: options.message.text,
    });
    return { sent: true };
  } catch (error) {
    // Never leak SMTP details or credentials to the browser.
    console.error("[email] Send failed:", (error as Error).message);
    return { sent: false };
  }
}

export async function sendVerificationEmail(options: {
  to: string;
  name?: string | null;
  verifyUrl: string;
  from?: EmailSettings;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  return sendEmail({
    to: options.to,
    from: options.from,
    message: verificationEmail({ name: options.name, verifyUrl: options.verifyUrl }),
  });
}

export async function sendRegistrationConfirmation(options: {
  registration: SafeRegistration;
  referralUrl: string;
  from?: EmailSettings;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const message = options.registration.isRewarded
    ? foundingMemberEmail({
        registration: options.registration,
        referralUrl: options.referralUrl,
      })
    : generalWaitlistEmail({
        registration: options.registration,
        referralUrl: options.referralUrl,
      });

  return sendEmail({
    to: options.registration.email,
    from: options.from,
    message,
  });
}

export function referralUrlForCode(code: string): string {
  return `${getAppUrl()}/?ref=${encodeURIComponent(code)}`;
}

export function verificationUrlForToken(token: string): string {
  return `${getAppUrl()}/verify?token=${encodeURIComponent(token)}`;
}

export function canExposeDevelopmentVerificationLink(): boolean {
  return !isProduction() && !isSmtpConfigured();
}

export const emailTemplates = {
  launchAnnouncement: launchAnnouncementEmail,
  appAvailability: appAvailabilityEmail,
};
