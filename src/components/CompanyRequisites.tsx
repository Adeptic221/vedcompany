import {
  getCompanyProfile,
  hasCompanyRequisites,
  type CompanyProfile,
} from "@/lib/company";

const LABELS: { key: keyof CompanyProfile; label: string }[] = [
  { key: "legalName", label: "Наименование" },
  { key: "inn", label: "ИНН" },
  { key: "kpp", label: "КПП" },
  { key: "ogrn", label: "ОГРН" },
  { key: "address", label: "Адрес" },
  { key: "bank", label: "Банк" },
  { key: "account", label: "Р/с" },
  { key: "corrAccount", label: "К/с" },
  { key: "bik", label: "БИК" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Телефон" },
];

export function CompanyRequisites({
  className = "",
}: {
  className?: string;
}) {
  const profile = getCompanyProfile();
  const ready = hasCompanyRequisites(profile);
  const rows = LABELS.filter((row) => Boolean(profile[row.key]));

  return (
    <section
      className={`border border-white/10 bg-white/[0.03] p-6 ${className}`.trim()}
    >
      <h2 className="text-xs uppercase tracking-[0.2em] text-white/55">
        Реквизиты
      </h2>

      {ready ? (
        <dl className="mt-5 space-y-3 text-sm">
          {rows.map(({ key, label }) => (
            <div
              key={key}
              className="grid gap-1 border-b border-white/5 pb-3 last:border-0 last:pb-0 sm:grid-cols-[140px_1fr]"
            >
              <dt className="text-white/40">{label}</dt>
              <dd className="text-white/80">{profile[key]}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-white/50">
          Юридические реквизиты VED появятся здесь после оформления карточки
          предприятия. До этого момента оператор сайта — VED / vedcompany.ru;
          актуальные данные для договора подтверждает менеджер при оформлении
          сделки.
        </p>
      )}
    </section>
  );
}
