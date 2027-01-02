import Link from "next/link";
import {
  getCompanyDisplayName,
  getCompanyProfile,
  hasCompanyRequisites,
} from "@/lib/company";

const FOOTER_LINKS = [
  { href: "/legal/privacy", label: "Конфиденциальность" },
  { href: "/legal/terms", label: "Соглашение" },
  { href: "/legal/consent", label: "Согласие на ПДн" },
  { href: "/legal/cookies", label: "Cookies" },
  { href: "/about", label: "О компании" },
  { href: "/app", label: "Приложение" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();
  const profile = getCompanyProfile();
  const name = getCompanyDisplayName(profile);
  const showInn = hasCompanyRequisites(profile) && Boolean(profile.inn);

  return (
    <footer className="relative z-10 border-t border-white/10 px-8 pb-8 pt-8 text-xs text-white/40 md:px-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p>
            © {year} {name} · vedcompany.ru
          </p>
          {showInn && <p>ИНН {profile.inn}</p>}
        </div>
        <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Legal">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-white/70"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
