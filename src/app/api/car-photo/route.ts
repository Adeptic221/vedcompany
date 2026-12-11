import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ALLOWED_HOSTS = new Set([
  "upload.wikimedia.org",
  "images.unsplash.com",
  "car3.autoimg.cn",
]);

function isAllowed(url: URL): boolean {
  if (ALLOWED_HOSTS.has(url.hostname)) return true;
  if (url.hostname.endsWith(".autoimg.cn")) return true;
  if (url.hostname.endsWith(".autohome.com.cn")) return true;
  if (url.hostname.endsWith(".carapis.com")) return true;
  return false;
}

/** Proxy remote car photos to avoid Wikimedia hotlink/rate-limit failures in the browser. */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("u");
  if (!raw) {
    return NextResponse.json({ error: "Missing u" }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json({ error: "Bad url" }, { status: 400 });
  }

  if (target.protocol !== "https:" || !isAllowed(target)) {
    return NextResponse.json({ error: "Host not allowed" }, { status: 403 });
  }

  try {
    const referer =
      target.hostname === "upload.wikimedia.org"
        ? "https://commons.wikimedia.org/"
        : target.hostname.endsWith(".autoimg.cn") || target.hostname.endsWith(".autohome.com.cn")
          ? "https://www.che168.com/"
          : undefined;

    const res = await fetch(target.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; VEDCompanyCatalogBot/1.0; +https://vedcompany.ru)",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        ...(referer ? { Referer: referer } : {}),
      },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream ${res.status}` },
        { status: 502 }
      );
    }

    const contentType = res.headers.get("content-type") || "image/jpeg";
    const buf = await res.arrayBuffer();
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return NextResponse.json({ error: "Fetch failed" }, { status: 502 });
  }
}
