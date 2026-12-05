export type CompanyProfile = {
  legalName: string;
  inn: string;
  kpp: string;
  ogrn: string;
  address: string;
  bank: string;
  account: string;
  corrAccount: string;
  bik: string;
  email: string;
  phone: string;
};

function env(name: string): string {
  return process.env[name]?.trim() || "";
}

export function getCompanyProfile(): CompanyProfile {
  return {
    legalName: env("COMPANY_LEGAL_NAME"),
    inn: env("COMPANY_INN"),
    kpp: env("COMPANY_KPP"),
    ogrn: env("COMPANY_OGRN"),
    address: env("COMPANY_ADDRESS"),
    bank: env("COMPANY_BANK"),
    account: env("COMPANY_ACCOUNT"),
    corrAccount: env("COMPANY_CORR_ACCOUNT"),
    bik: env("COMPANY_BIK"),
    email: env("COMPANY_EMAIL"),
    phone: env("COMPANY_PHONE"),
  };
}

export function hasCompanyRequisites(profile: CompanyProfile = getCompanyProfile()): boolean {
  return Boolean(profile.legalName && (profile.inn || profile.ogrn));
}

/** Short label for footer / legal operator line. */
export function getCompanyDisplayName(
  profile: CompanyProfile = getCompanyProfile()
): string {
  return profile.legalName || "ВЭД";
}

export function getOperatorLabel(
  profile: CompanyProfile = getCompanyProfile()
): string {
  if (hasCompanyRequisites(profile)) {
    const inn = profile.inn ? `, ИНН ${profile.inn}` : "";
    return `${profile.legalName}${inn}`;
  }
  return "ВЭД / vedcompany.ru";
}
