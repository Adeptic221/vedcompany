import { promises as fs } from "fs";
import path from "path";

export type OtpRecord = {
  phone: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  sentAt: number;
  sendCount: number;
  windowStart: number;
};

const OTP_FILE = path.join(process.cwd(), "data", "otp.json");
const memory = new Map<string, OtpRecord>();

async function readAll(): Promise<Record<string, OtpRecord>> {
  try {
    const raw = await fs.readFile(OTP_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeAll(data: Record<string, OtpRecord>): Promise<void> {
  await fs.mkdir(path.dirname(OTP_FILE), { recursive: true });
  await fs.writeFile(OTP_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function getOtp(phone: string): Promise<OtpRecord | null> {
  if (memory.has(phone)) return memory.get(phone) || null;
  const all = await readAll();
  const row = all[phone];
  if (row) memory.set(phone, row);
  return row || null;
}

export async function setOtp(record: OtpRecord): Promise<void> {
  memory.set(record.phone, record);
  try {
    const all = await readAll();
    all[record.phone] = record;
    // drop expired
    const now = Date.now();
    for (const key of Object.keys(all)) {
      if (all[key].expiresAt < now) delete all[key];
    }
    await writeAll(all);
  } catch (err) {
    console.warn("[otp] file write failed:", err);
  }
}

export async function clearOtp(phone: string): Promise<void> {
  memory.delete(phone);
  try {
    const all = await readAll();
    delete all[phone];
    await writeAll(all);
  } catch {
    /* ignore */
  }
}

export const OTP_COOKIE = "ved_sms_otp";
const OTP_COOKIE_MAX_AGE = 60 * 60;

function otpSecret(): string | null {
  return (
    process.env.AUTH_SECRET ||
    process.env.ADMIN_SECRET ||
    process.env.SYNC_CRON_SECRET ||
    null
  );
}

function base64UrlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return Buffer.from(bin, "binary")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  return Buffer.from(padded, "base64").toString("utf8");
}

async function hmacHex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Подписанная cookie с кодом входа: не зависит от файла и инстанса Vercel. */
export async function sealOtpCookie(record: OtpRecord): Promise<string | null> {
  const secret = otpSecret();
  if (!secret) return null;
  const data = base64UrlEncode(new TextEncoder().encode(JSON.stringify(record)));
  const sig = await hmacHex(data, secret);
  return `${data}.${sig}`;
}

export async function readOtpCookie(
  raw: string | undefined | null
): Promise<OtpRecord | null> {
  if (!raw) return null;
  const secret = otpSecret();
  if (!secret) return null;
  const [data, sig] = raw.split(".");
  if (!data || !sig) return null;
  const expected = await hmacHex(data, secret);
  if (expected.length !== sig.length) return null;
  let ok = true;
  for (let i = 0; i < expected.length; i++) {
    if (expected.charCodeAt(i) !== sig.charCodeAt(i)) ok = false;
  }
  if (!ok) return null;
  try {
    const parsed = JSON.parse(base64UrlDecode(data)) as OtpRecord;
    if (!parsed?.phone || !parsed.codeHash || !parsed.expiresAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return undefined;
}

export function otpCookieOptions(value: string) {
  return {
    name: OTP_COOKIE,
    value,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: OTP_COOKIE_MAX_AGE,
  };
}

export function clearOtpCookieOptions() {
  return {
    name: OTP_COOKIE,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}

export async function hashOtpCode(code: string): Promise<string> {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.ADMIN_SECRET ||
    process.env.SYNC_CRON_SECRET ||
    "ved-otp";
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(code));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}