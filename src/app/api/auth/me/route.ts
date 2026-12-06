import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  USER_COOKIE,
  createSessionToken,
  userCookieOptions,
  verifySessionToken,
} from "@/lib/auth/session";
import { updateUserProfile } from "@/lib/auth/users-store";
import type { PublicUser } from "@/types/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  const session = await verifySessionToken(jar.get(USER_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: session.sub,
      email: session.email,
      name: session.name,
      phone: session.phone,
    },
  });
}

export async function PATCH(request: Request) {
  const jar = await cookies();
  const session = await verifySessionToken(jar.get(USER_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { name?: string; phone?: string };
  const nextName =
    typeof body.name === "string" ? body.name.trim() : session.name;
  const nextPhone =
    typeof body.phone === "string" ? body.phone.trim() : session.phone;

  let updated: PublicUser | null = null;
  let storeError: string | null = null;
  try {
    updated = await updateUserProfile(
      session.sub,
      { name: nextName, phone: nextPhone },
      { email: session.email }
    );
  } catch (err) {
    console.error("[auth/me] profile store failed:", err);
    storeError =
      err instanceof Error ? err.message.slice(0, 180) : "store failed";
  }

  // Session cookie always updates so the client keeps name/phone even if
  // GitHub users.json is temporarily unavailable on Vercel.
  const user: PublicUser = updated || {
    id: session.sub,
    email: session.email,
    name: nextName || session.name,
    phone: nextPhone || session.phone,
    createdAt: new Date().toISOString(),
  };

  const token = await createSessionToken(user);
  const res = NextResponse.json({
    user,
    persisted: Boolean(updated),
    ...(storeError && !updated
      ? { warning: "Профиль обновлён в сессии; серверное хранилище временно недоступно." }
      : {}),
  });
  if (token) res.cookies.set(userCookieOptions(token));
  return res;
}
