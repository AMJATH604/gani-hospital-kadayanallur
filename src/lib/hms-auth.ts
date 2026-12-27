import crypto from "crypto";
import { cookies } from "next/headers";
import type { HmsRole, HmsSessionUser } from "@/lib/hms-roles";
import { HMS_ROLE_PRESETS } from "@/lib/hms-roles";

export type { HmsRole, HmsSessionUser };
export { HMS_ROLE_PRESETS };

const COOKIE_NAME = "gani_hms_session";

function getSecret(): string {
  return (
    process.env.PAYLOAD_SECRET || "gani-hospital-hms-dev-secret-change-in-production"
  );
}

export function signHmsSession(user: HmsSessionUser): string {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyHmsSession(token?: string): HmsSessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as HmsSessionUser;
  } catch {
    return null;
  }
}

export async function getHmsSession(): Promise<HmsSessionUser | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  return verifyHmsSession(raw);
}

export const HMS_COOKIE_NAME = COOKIE_NAME;

export function hashHmsPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyHmsPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}
