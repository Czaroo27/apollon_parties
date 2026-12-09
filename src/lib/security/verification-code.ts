import { createHash, randomInt, timingSafeEqual } from "crypto";

export function generateVerificationCode(): string {
  return randomInt(100000, 1000000).toString();
}

export function hashVerificationCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export function isVerificationCodeValid(code: string, hash: string): boolean {
  const provided = hashVerificationCode(code);
  const a = Buffer.from(provided);
  const b = Buffer.from(hash);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeEmailForUniqueness(email: string): string {
  const normalized = normalizeEmail(email);
  const [localPart, domain] = normalized.split("@");
  if (!localPart || !domain) {
    return normalized;
  }

  if (domain === "gmail.com" || domain === "googlemail.com") {
    const localWithoutPlus = localPart.split("+")[0]!;
    const compact = localWithoutPlus.replace(/\./g, "");
    return `${compact}@gmail.com`;
  }

  return normalized;
}
