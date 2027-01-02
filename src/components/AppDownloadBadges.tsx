import Link from "next/link";
import { ANDROID_APK_FILENAME, ANDROID_APK_HREF } from "@/lib/app-download";

function AndroidIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.6 9.48 19.44 6.3a.63.63 0 0 0-1.09-.63l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67a.63.63 0 0 0-1.09.63L6.4 9.48A10.81 10.81 0 0 0 1.5 18h21a10.81 10.81 0 0 0-4.9-8.52ZM7.5 15.25A1.25 1.25 0 1 1 8.75 14 1.25 1.25 0 0 1 7.5 15.25Zm9 0A1.25 1.25 0 1 1 17.75 14 1.25 1.25 0 0 1 16.5 15.25Z" />
    </svg>
  );
}

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.63c.03 3.2 2.8 4.27 2.83 4.28-.02.07-.44 1.52-1.46 3-.88 1.28-1.8 2.56-3.24 2.59-1.42.03-1.87-.84-3.5-.84-1.62 0-2.13.81-3.47.87-1.39.05-2.45-1.39-3.34-2.67-1.82-2.63-3.21-7.43-1.34-10.67.93-1.61 2.59-2.63 4.39-2.66 1.37-.03 2.66.92 3.5.92.83 0 2.4-1.14 4.05-.97.69.03 2.62.28 3.86 2.1-.1.06-2.3 1.34-2.28 4.05ZM14.7 5.3c.74-.9 1.24-2.14 1.1-3.38-1.07.04-2.36.71-3.12 1.61-.69.8-1.29 2.08-1.13 3.3 1.19.09 2.41-.6 3.15-1.53Z" />
    </svg>
  );
}

export function AppDownloadBadges({
  size = "md",
}: {
  size?: "sm" | "md";
}) {
  const box =
    size === "sm"
      ? "min-w-[148px] px-3 py-2"
      : "min-w-[168px] px-4 py-3";
  const icon = size === "sm" ? "h-6 w-6" : "h-7 w-7";
  const title = size === "sm" ? "text-sm" : "text-base";

  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={ANDROID_APK_HREF}
        download={ANDROID_APK_FILENAME}
        className={`inline-flex items-center gap-3 border border-white/40 bg-white/[0.04] text-white transition hover:border-white hover:bg-white/[0.08] ${box}`}
      >
        <AndroidIcon className={icon} />
        <span className="text-left leading-tight">
          <span className="block text-[10px] uppercase tracking-[0.18em] text-white/55">
            Скачать для
          </span>
          <span className={`block font-medium ${title}`}>Android</span>
        </span>
      </a>
      <Link
        href="/app#iphone"
        className={`inline-flex items-center gap-3 border border-white/40 bg-white/[0.04] text-white transition hover:border-white hover:bg-white/[0.08] ${box}`}
      >
        <AppleIcon className={icon} />
        <span className="text-left leading-tight">
          <span className="block text-[10px] uppercase tracking-[0.18em] text-white/55">
            Установить на
          </span>
          <span className={`block font-medium ${title}`}>iPhone</span>
        </span>
      </Link>
    </div>
  );
}
