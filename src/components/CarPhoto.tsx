"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { normalizeCarPhotoUrl } from "@/lib/catalog/photo-url";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fallbackColor?: string;
  fallbackLabel?: string;
  /** Used when primary src fails (broken Wikimedia, etc.). */
  fallbackSrc?: string | null;
};

function toDisplaySrc(url: string): string {
  try {
    const parsed = new URL(url);
    if (
      parsed.hostname === "upload.wikimedia.org" ||
      parsed.hostname.endsWith(".autoimg.cn") ||
      parsed.hostname.endsWith(".autohome.com.cn")
    ) {
      return `/api/car-photo?u=${encodeURIComponent(url)}`;
    }
    return url;
  } catch {
    return url;
  }
}

export function CarPhoto({
  src,
  alt,
  className = "object-cover",
  sizes,
  priority,
  fallbackColor = "#1a3a5c",
  fallbackLabel,
  fallbackSrc,
}: Props) {
  const primary = useMemo(() => {
    const normalized = normalizeCarPhotoUrl(src);
    return normalized ? toDisplaySrc(normalized) : undefined;
  }, [src]);

  const secondary = useMemo(() => {
    if (!fallbackSrc || fallbackSrc === src) return undefined;
    const normalized = normalizeCarPhotoUrl(fallbackSrc);
    return normalized ? toDisplaySrc(normalized) : undefined;
  }, [fallbackSrc, src]);

  const [stage, setStage] = useState<"primary" | "fallback" | "empty">(
    primary ? "primary" : secondary ? "fallback" : "empty"
  );

  useEffect(() => {
    setStage(primary ? "primary" : secondary ? "fallback" : "empty");
  }, [primary, secondary]);

  const displaySrc =
    stage === "primary" ? primary : stage === "fallback" ? secondary : undefined;

  if (!displaySrc) {
    return (
      <div
        className="flex h-full w-full items-center justify-center"
        style={{ background: `linear-gradient(135deg, ${fallbackColor}, #0a1628)` }}
      >
        <span className="text-4xl font-light tracking-widest text-white/20">
          {fallbackLabel ?? alt.slice(0, 12)}
        </span>
      </div>
    );
  }

  return (
    <Image
      key={displaySrc}
      src={displaySrc}
      alt={alt}
      fill
      className={className}
      sizes={sizes}
      priority={priority}
      unoptimized
      onError={() => {
        if (stage === "primary" && secondary) {
          setStage("fallback");
          return;
        }
        setStage("empty");
      }}
    />
  );
}
