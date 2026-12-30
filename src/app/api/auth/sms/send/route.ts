import { NextResponse } from "next/server";
import { normalizePhone, maskPhone } from "@/lib/auth/phone";
import {
  OTP_COOKIE,
  hashOtpCode,
  otpCookieOptions,
  readCookie,
  readOtpCookie,
  sealOtpCookie,
  type OtpRecord,
} from "@/lib/auth/otp-store";
import { generateOtpCode, sendSmsCode } from "@/lib/auth/sms";

export const dynamic = "force-dynamic";

const RESEND_MS = 60_000;
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const TTL_MS = 5 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { phone?: string };
    const phone = normalizePhone(body.phone || "");
    if (!phone) {
      return NextResponse.json(
        { error: "Укажите телефон в формате +7 XXX XXX-XX-XX" },
        { status: 400 }
      );
    }

    const now = Date.now();
    const prev = await readOtpCookie(readCookie(request, OTP_COOKIE));
    const samePhone = prev?.phone === phone ? prev : null;

    if (samePhone && now - samePhone.sentAt < RESEND_MS) {
      const wait = Math.ceil((RESEND_MS - (now - samePhone.sentAt)) / 1000);
      return NextResponse.json(
        { error: `Повторная отправка через ${wait} сек.` },
        { status: 429 }
      );
    }

    let sendCount = 1;
    let windowStart = now;
    if (samePhone && now - samePhone.windowStart < WINDOW_MS) {
      sendCount = samePhone.sendCount + 1;
      windowStart = samePhone.windowStart;
      if (sendCount > MAX_PER_WINDOW) {
        return NextResponse.json(
          { error: "Слишком много запросов. Попробуйте через час." },
          { status: 429 }
        );
      }
    }

    const code = generateOtpCode();
    const codeHash = await hashOtpCode(code);
    const send = await sendSmsCode(phone, code);
    if (!send.ok) {
      return NextResponse.json(
        { error: send.error || "Не удалось отправить SMS" },
        { status: 502 }
      );
    }

    const record: OtpRecord = {
      phone,
      codeHash,
      expiresAt: now + TTL_MS,
      attempts: 0,
      sentAt: now,
      sendCount,
      windowStart,
    };
    const sealed = await sealOtpCookie(record);
    if (!sealed) {
      return NextResponse.json(
        { error: "Не настроен AUTH_SECRET / ADMIN_SECRET на сервере" },
        { status: 500 }
      );
    }

    const payload: Record<string, unknown> = {
      ok: true,
      phoneMasked: maskPhone(phone),
      expiresIn: 300,
      resendIn: 60,
      provider: send.provider,
    };

    if (send.provider === "dev") {
      payload.devCode = code;
    }

    const res = NextResponse.json(payload);
    res.cookies.set(otpCookieOptions(sealed));
    return res;
  } catch (err) {
    console.error("[auth/sms/send]", err);
    return NextResponse.json(
      { error: "Не удалось отправить код" },
      { status: 500 }
    );
  }
}
