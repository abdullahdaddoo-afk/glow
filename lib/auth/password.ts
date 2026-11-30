import { compare, hash } from "bcryptjs";

const ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ROUNDS);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  try {
    return await compare(password, passwordHash);
  } catch {
    return false;
  }
}

export function passwordProblems(password: string): string[] {
  const problems: string[] = [];
  if (password.length < 10) problems.push("Use at least 10 characters.");
  if (!/[A-Z]/.test(password)) problems.push("Include an uppercase letter.");
  if (!/[a-z]/.test(password)) problems.push("Include a lowercase letter.");
  if (!/[0-9]/.test(password)) problems.push("Include a number.");
  return problems;
}
