import { ApiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db/connect";
import { EmailVerification } from "@/lib/models/EmailVerification";
import { WaitlistUser } from "@/lib/models/WaitlistUser";
import {
  canExposeDevelopmentVerificationLink,
  sendVerificationEmail,
  verificationUrlForToken,
} from "@/lib/email/mailer";
import { getSiteSettings } from "@/lib/settings/service";
import {
  generateVerificationToken,
  hashToken,
} from "@/lib/utils/codes";
import { normalizeEmail } from "@/lib/utils/email";
import { toSafeRegistration } from "@/lib/waitlist/serialize";
import type { SafeRegistration } from "@/lib/types";

const TOKEN_MINUTES = 30;

export async function requestRegistrationVerification(email: string): Promise<{
  requested: true;
  delivery: "email" | "development" | "skipped";
  devVerificationUrl?: string;
}> {
  await connectDB();
  const normalizedEmail = normalizeEmail(email);

  const user = await WaitlistUser.findOne({ normalizedEmail, isBlocked: false })
    .select("_id email firstName")
    .lean();

  // Always return the same response shape so the endpoint cannot be used to
  // enumerate registered email addresses.
  if (!user) {
    return { requested: true, delivery: "skipped" };
  }

  const rawToken = generateVerificationToken();
  await EmailVerification.create({
    email: user.email,
    normalizedEmail,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(Date.now() + TOKEN_MINUTES * 60 * 1000),
    usedAt: null,
  });

  const verifyUrl = verificationUrlForToken(rawToken);
  const settings = await getSiteSettings().catch(() => null);
  const result = await sendVerificationEmail({
    to: user.email,
    name: user.firstName,
    verifyUrl,
    from: settings?.emailSettings,
  });

  if (result.skipped && canExposeDevelopmentVerificationLink()) {
    console.info(`[email] Development verification link: ${verifyUrl}`);
    return {
      requested: true,
      delivery: "development",
      devVerificationUrl: verifyUrl,
    };
  }

  return { requested: true, delivery: result.sent ? "email" : "skipped" };
}

export async function consumeVerificationToken(token: string): Promise<{
  registration: SafeRegistration;
  userId: string;
}> {
  await connectDB();

  const record = await EmailVerification.findOneAndUpdate(
    {
      tokenHash: hashToken(token),
      usedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { $set: { usedAt: new Date() } },
    { returnDocument: "after" },
  ).lean();

  if (!record) {
    throw new ApiError(
      400,
      "INVALID_TOKEN",
      "This verification link is invalid or has expired. Request a new one below.",
    );
  }

  const user = await WaitlistUser.findOne({
    normalizedEmail: record.normalizedEmail,
  });

  if (!user || user.isBlocked) {
    throw new ApiError(
      403,
      "REGISTRATION_UNAVAILABLE",
      "This registration is not available. Please contact support.",
    );
  }

  if (!user.emailVerified) {
    user.emailVerified = true;
    await user.save();
  }

  return {
    registration: toSafeRegistration(user),
    userId: String(user._id),
  };
}
