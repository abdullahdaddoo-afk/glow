import { createHash, randomBytes, randomInt } from "node:crypto";

// Ambiguous characters (0/O, 1/I) are omitted so codes can be read aloud.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomCode(length: number): string {
  let output = "";
  for (let i = 0; i < length; i += 1) {
    output += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  }
  return output;
}

export function generateReferralCode(): string {
  return `GLOW-${randomCode(5)}`;
}

export function generateClaimCode(): string {
  return `GR-${randomCode(4)}-${randomCode(4)}`;
}

export function generateVerificationToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export function hashIp(ip: string): string {
  return createHash("sha256")
    .update(`${ip}:${process.env.AUTH_SECRET ?? "glowratio"}`)
    .digest("hex")
    .slice(0, 32);
}
