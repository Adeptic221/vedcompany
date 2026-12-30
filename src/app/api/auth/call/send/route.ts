import { NextResponse } from "next/server";
import { maskPhone, normalizePhone } from "@/lib/auth/phone";
import { requestCodeCall } from "@/lib/auth/code-call";
import {
  OTP_COOKIE,
  hashOtpCode,
  otpCookieOptions,
  readCookie,
  readOtpCookie,
  sealOtpCookie,
  type OtpRecord,
} from "@/lib/auth/otp-store";
import { getClientIp } from "@/lib/security/request";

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
        { error: `Повторный звонок через ${wait} сек.` },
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

    const call = await requestCodeCall(phone, getClientIp(request));
    if (!call.ok) {
      return NextResponse.json({ error: call.error }, { status: 502 });
    }

    const record: OtpRecord = {
      phone,
      codeHash: await hashOtpCode(call.code),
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

    const res = NextResponse.json({
      ok: true,
      phoneMasked: maskPhone(phone),
      expiresIn: 300,
      resendIn: 60,
    });
    res.cookies.set(otpCookieOptions(sealed));
    return res;
  } catch (err) {
    console.error("[auth/call/send]", err);
    return NextResponse.json(
      { error: "Не удалось выполнить звонок" },
      { status: 500 }
    );
  }
}
