import type { Metadata } from "next";

function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

export function getSiteVerification(): Metadata["verification"] | undefined {
  const google = env("GOOGLE_SITE_VERIFICATION");
  const yandex = env("YANDEX_SITE_VERIFICATION");
  const bing = env("BING_SITE_VERIFICATION");

  if (!google && !yandex && !bing) return undefined;

  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}
