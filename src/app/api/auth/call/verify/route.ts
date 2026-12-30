import { NextResponse } from "next/server";
import { normalizePhone } from "@/lib/auth/phone";
import {
  OTP_COOKIE,
  clearOtpCookieOptions,
  hashOtpCode,
  otpCookieOptions,
  readCookie,
  readOtpCookie,
  sealOtpCookie,
} from "@/lib/auth/otp-store";
import { createSessionToken, userCookieOptions } from "@/lib/auth/session";
import { upsertUserByPhone } from "@/lib/auth/users-store";

export const dynamic = "force-dynamic";

const MAX_ATTEMPTS = 5;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      phone?: string;
      code?: string;
      name?: string;
    };

    const phone = normalizePhone(body.phone || "");
    const code = (body.code || "").replace(/\D/g, "");

    if (!phone) {
      return NextResponse.json(
        { error: "Укажите корректный телефон" },
        { status: 400 }
      );
    }
    if (code.length !== 4) {
      return NextResponse.json(
        { error: "Введите последние 4 цифры номера, с которого вам позвонили" },
        { status: 400 }
      );
    }

    const otp = await readOtpCookie(readCookie(request, OTP_COOKIE));
    if (!otp || otp.phone !== phone) {
      return NextResponse.json(
        { error: "Сначала запросите звонок" },
        { status: 400 }
      );
    }
    if (Date.now() > otp.expiresAt) {
      const res = NextResponse.json(
        { error: "Время истекло. Запросите звонок ещё раз." },
        { status: 400 }
      );
      res.cookies.set(clearOtpCookieOptions());
      return res;
    }
    if (otp.attempts >= MAX_ATTEMPTS) {
      const res = NextResponse.json(
        { error: "Слишком много попыток. Запросите звонок ещё раз." },
        { status: 429 }
      );
      res.cookies.set(clearOtpCookieOptions());
      return res;
    }

    const hash = await hashOtpCode(code);
    if (hash !== otp.codeHash) {
      otp.attempts += 1;
      const sealed = await sealOtpCookie(otp);
      const res = NextResponse.json(
        { error: "Неверные цифры. Введите последние 4 цифры номера входящего звонка." },
        { status: 401 }
      );
      if (sealed) res.cookies.set(otpCookieOptions(sealed));
      return res;
    }

    const user = await upsertUserByPhone({
      phone,
      name: body.name,
    });
    const token = await createSessionToken(user);
    if (!token) {
      return NextResponse.json(
        { error: "Не настроен AUTH_SECRET / ADMIN_SECRET на сервере" },
        { status: 500 }
      );
    }

    const res = NextResponse.json({ user });
    res.cookies.set(userCookieOptions(token));
    res.cookies.set(clearOtpCookieOptions());
    return res;
  } catch (err) {
    console.error("[auth/call/verify]", err);
    return NextResponse.json(
      { error: "Не удалось подтвердить звонок" },
      { status: 500 }
    );
  }
}
