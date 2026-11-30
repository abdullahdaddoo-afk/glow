import { z } from "zod";
import { DISCOVERY_SOURCES, GENDERS } from "@/lib/types";
import { isValidEmail } from "@/lib/utils/email";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .optional()
    .transform((value) => (value ? value : undefined));

const emailField = z
  .string()
  .trim()
  .max(320, "Email address is too long.")
  .refine(isValidEmail, { message: "Enter a valid email address." })
  .transform((value) => value.toLowerCase());

export const waitlistFormSchema = z.object({
  email: emailField,
  firstName: optionalText(80),
  country: optionalText(80),
  gender: z.enum(GENDERS).optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  discoverySource: z
    .enum(DISCOVERY_SOURCES)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  marketingConsent: z.boolean().optional().default(false),
  referralCode: z
    .string()
    .trim()
    .max(20)
    .optional()
    .transform((value) => (value ? value.toUpperCase() : undefined)),
  // Honeypot: real users never see or fill this field.
  website: z.string().max(200).optional(),
});

export type WaitlistFormInput = z.input<typeof waitlistFormSchema>;
export type WaitlistFormValues = z.output<typeof waitlistFormSchema>;

export const registerSchema = waitlistFormSchema.extend({
  utmSource: optionalText(200),
  utmMedium: optionalText(200),
  utmCampaign: optionalText(200),
  utmContent: optionalText(200),
  utmTerm: optionalText(200),
  landingPage: optionalText(1000),
});

export type RegisterInput = z.output<typeof registerSchema>;

export const verifySchema = z
  .object({
    email: z.string().trim().max(320).optional(),
    token: z.string().trim().min(20).max(300).optional(),
  })
  .refine((value) => Boolean(value.email) !== Boolean(value.token), {
    message: "Provide either an email address or a verification token.",
  });

export type VerifyInput = z.output<typeof verifySchema>;

export const referralValidateSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .transform((value) => value.toUpperCase()),
});

export const referralTrackSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .transform((value) => value.toUpperCase()),
  landingPage: optionalText(1000),
  source: optionalText(120),
  utmSource: optionalText(200),
  utmMedium: optionalText(200),
  utmCampaign: optionalText(200),
});
