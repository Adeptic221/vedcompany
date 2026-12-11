/**
 * Estimate of Russian personal-import customs for passenger cars (физлицо),
 * aligned with EAEU Council Decision No. 107 (единые ставки) as published on tks.ru.
 *
 * Not legal advice — estimate for catalog / sync pricing.
 */

export type CustomsFuel = "Petrol" | "Diesel" | "Hybrid" | "Electric" | string;

export interface CustomsInput {
  priceRub: number;
  engineVolumeCc: number;
  ageYears: number;
  /** Точный возраст в месяцах (предпочтительно). Если не задан — ageYears × 12. */
  ageMonths?: number;
  /** Fuel / powertrain; Electric uses STP-style estimate instead of единые ставки. */
  fuel?: CustomsFuel;
  /** Engine power in hp — used for recycling fee льготный threshold (≤160). */
  powerHp?: number;
  /** EUR→RUB rate; defaults to env or ~CB-style fallback. */
  euroRate?: number;
}

export interface CustomsBreakdown {
  /** Единая ставка (or EV duty). Includes customs clearance fee. */
  duty: number;
  /** Separate VAT — 0 under единые ставки; set for EV STP estimate. */
  vat: number;
  recyclingFee: number;
  clearanceFee: number;
}

export interface CustomsResult {
  totalRub: number;
  breakdown: CustomsBreakdown;
  source: "tks.ru" | "estimate";
}

/** Fallback if env/CBR unavailable — keep near current CBR, not an old peak. */
const DEFAULT_EURO_RATE = 90.5;

/** Preferential recycling (физлицо, личное пользование): base 20_000 × 0.17 / 0.26. */
const RECYCLING_PREF_NEW = 3_400;
const RECYCLING_PREF_OLD = 5_200;
const RECYCLING_BASE = 20_000;
const RECYCLING_POWER_LIMIT_HP = 160;
const RECYCLING_VOLUME_LIMIT_CC = 3_000;
const RECYCLING_EV_POWER_LIMIT_HP = 80;

/**
 * Коммерческая шкала ПП № 1291 (ред. 1713), ДВС, по ступеням мощности.
 * Ступени (л.с.): ≤160 | 160–190 | 190–220 | 220–250 | 250–280 | 280–310 |
 * 310–340 | 340–370 | 370–400 | 400–430 | 430–460 | 460–500 | >500.
 * Сумма = 20 000 ₽ × коэффициент. Льгота физлица (3 400 / 5 200 ₽) — только ≤160 л.с. и ≤3 000 см³.
 */
const UTIL_HP_UPPER = [160, 190, 220, 250, 280, 310, 340, 370, 400, 430, 460, 500];
type UtilBand = "le1" | "1_2" | "2_3" | "3_35" | "35p";
/** Index 0 = до 160 л.с., … 12 = свыше 500. Для ≤1000 см³ строки выше 250 л.с. одинаковые. */
const UTIL_COEFF_BY_BAND: Record<UtilBand, { newK: number[]; oldK: number[] }> = {
  le1: {
    newK: [14.88, 15.36, 15.84, 16.2, 17.28, 17.28, 17.28, 17.28, 17.28, 17.28, 17.28, 17.28, 17.28],
    oldK: [27.6, 28.44, 29.28, 30.12, 30.12, 30.12, 30.12, 30.12, 30.12, 30.12, 30.12, 30.12, 30.12],
  },
  "1_2": {
    newK: [40.04, 45, 47.64, 50.52, 57.12, 64.56, 72.96, 83.16, 94.8, 108, 123.24, 140.4, 160.08],
    oldK: [70.44, 74.64, 79.2, 83.88, 91.92, 100.56, 110.16, 120.6, 132, 144.6, 158.4, 173.4, 189.84],
  },
  "2_3": {
    newK: [112.52, 115.34, 118.2, 120.12, 126, 131.04, 136.32, 141.72, 147.48, 153.36, 159.48, 165.84, 172.44],
    oldK: [170.36, 172.8, 175.08, 177.6, 183, 188.52, 193.68, 199.08, 204.72, 210.48, 216.36, 222.36, 228.6],
  },
  "3_35": {
    newK: [129.2, 131.76, 134.4, 137.16, 140.52, 144, 151.92, 160.32, 169.2, 178.44, 188.28, 198.6, 209.52],
    oldK: [197.81, 200.04, 202.2, 204.36, 207.24, 212.4, 217.8, 224.28, 231, 237.96, 245.04, 252.48, 260.04],
  },
  "35p": {
    newK: [164.53, 167.28, 170.16, 173.04, 176.52, 180, 186.36, 192.88, 199.68, 206.64, 213.84, 221.28, 229.08],
    oldK: [216.29, 219.48, 222.84, 226.2, 231.36, 236.64, 249.6, 263.4, 277.92, 293.16, 309.36, 326.4, 344.28],
  },
};

function utilsBand(cc: number): UtilBand {
  if (cc <= 1000) return "le1";
  if (cc <= 2000) return "1_2";
  if (cc <= 3000) return "2_3";
  if (cc <= 3500) return "3_35";
  return "35p";
}

/** Коэффициент перечня ПП № 1291 (ред. 1713) для ДВС; утильсбор = 20 000 × K. */
function utilsborCoefficient(cc: number, hp: number | undefined, older: boolean): number {
  const idx = hp == null ? 0 : UTIL_HP_UPPER.findIndex((upper) => hp <= upper);
  const step = idx === -1 ? 12 : idx;
  const row = UTIL_COEFF_BY_BAND[utilsBand(cc)];
  return older ? row.oldK[step] : row.newK[step];
}

/** Электромобили и EREV: 30-минутная мощность электромотора, 9 строк перечня ПП № 1291 (ред. 1713). */
const UTIL_EV_HP_UPPER = [80, 100, 130, 160, 190, 220, 250, 280];
const UTIL_EV_K = {
  newK: [40.04, 49.56, 65.88, 78, 92.4, 109.68, 129.96, 153.96, 182.4],
  oldK: [70.44, 82.08, 95.64, 111.36, 129.72, 151.2, 176.16, 205.2, 239.04],
};

function evUtilsborCoefficient(hp: number | undefined, older: boolean): number {
  const idx = hp == null ? 0 : UTIL_EV_HP_UPPER.findIndex((upper) => hp <= upper);
  const step = idx === -1 ? UTIL_EV_K.newK.length - 1 : idx;
  return older ? UTIL_EV_K.oldK[step] : UTIL_EV_K.newK[step];
}

/** Under-3y: value brackets in EUR → { percent, minEuroPerCc }. Decision 107. */
const UNDER3_BY_VALUE: { maxEuro: number; percent: number; minEurPerCc: number }[] = [
  { maxEuro: 8_500, percent: 0.54, minEurPerCc: 2.5 },
  { maxEuro: 16_700, percent: 0.48, minEurPerCc: 3.5 },
  { maxEuro: 42_300, percent: 0.48, minEurPerCc: 5.5 },
  { maxEuro: 84_500, percent: 0.48, minEurPerCc: 7.5 },
  { maxEuro: 169_000, percent: 0.48, minEurPerCc: 15 },
  { maxEuro: Infinity, percent: 0.48, minEurPerCc: 20 },
];

const AGE_3_TO_5_EUR_PER_CC: { maxCc: number; eurPerCc: number }[] = [
  { maxCc: 1000, eurPerCc: 1.5 },
  { maxCc: 1500, eurPerCc: 1.7 },
  { maxCc: 1800, eurPerCc: 2.5 },
  { maxCc: 2300, eurPerCc: 2.7 },
  { maxCc: 3000, eurPerCc: 3.0 },
  { maxCc: Infinity, eurPerCc: 3.6 },
];

const AGE_OVER_5_EUR_PER_CC: { maxCc: number; eurPerCc: number }[] = [
  { maxCc: 1000, eurPerCc: 3.0 },
  { maxCc: 1500, eurPerCc: 3.2 },
  { maxCc: 1800, eurPerCc: 3.5 },
  { maxCc: 2300, eurPerCc: 4.8 },
  { maxCc: 3000, eurPerCc: 5.0 },
  { maxCc: Infinity, eurPerCc: 5.7 },
];

function pickRate<T extends { maxCc: number }>(rows: T[], cc: number): T {
  return rows.find((r) => cc <= r.maxCc) ?? rows[rows.length - 1];
}

export function getEuroRate(explicit?: number): number {
  if (explicit != null && Number.isFinite(explicit) && explicit > 0) return explicit;
  const fromEnv = Number(
    process.env.NEXT_PUBLIC_EUR_RUB_RATE ?? process.env.EUR_RUB_RATE ?? ""
  );
  if (Number.isFinite(fromEnv) && fromEnv > 0) return fromEnv;
  return DEFAULT_EURO_RATE;
}

/** Customs clearance fee (сборы за таможенные операции), RUB brackets. */
export function customsClearanceFee(priceRub: number): number {
  const p = Math.max(0, priceRub);
  if (p <= 200_000) return 775;
  if (p <= 450_000) return 1_550;
  if (p <= 1_200_000) return 3_100;
  if (p <= 2_700_000) return 8_530;
  if (p <= 4_200_000) return 12_000;
  if (p <= 5_500_000) return 15_500;
  if (p <= 7_000_000) return 20_000;
  if (p <= 8_000_000) return 23_000;
  if (p <= 9_000_000) return 25_000;
  if (p <= 10_000_000) return 27_000;
  return 30_000;
}

function isElectric(fuel?: CustomsFuel): boolean {
  const f = String(fuel || "").trim().toLowerCase();
  // Каталог пишет «Электро», API — «electric» / «ev».
  return f === "electric" || f === "ev" || f === "электро";
}

/**
 * Возраст в месяцах по дате первой регистрации («ГГГГ-ММ» из ReefAPI).
 * Если даты нет — как в правилах без документа: с 1 июля года выпуска.
 */
export function ageMonthsFromRegistration(
  firstRegistration: string | undefined,
  fallbackYear: number,
  now = new Date()
): number {
  const nowMonthIndex = now.getFullYear() * 12 + now.getMonth(); // 0-based month index
  const m = String(firstRegistration || "").match(/^(\d{4})-(\d{1,2})$/);
  let regMonthIndex: number;
  if (m) {
    regMonthIndex = Number(m[1]) * 12 + (Number(m[2]) - 1);
  } else {
    regMonthIndex = fallbackYear * 12 + 6; // 1 июля года
  }
  return Math.max(0, nowMonthIndex - regMonthIndex);
}

const UTIL_OLDER_FROM_MONTHS = 36; // «старше 3 лет»
const DUTY_UNDER3_BELOW_MONTHS = 36; // «до 3 лет»
const DUTY_3_TO_5_MAX_MONTHS = 60; // «от 3 до 5 лет» включительно

export function calculateRecyclingFee(input: {
  ageYears: number;
  ageMonths?: number;
  engineVolumeCc: number;
  powerHp?: number;
  fuel?: CustomsFuel;
}): number {
  const { ageYears, engineVolumeCc, powerHp, fuel } = input;
  const ageMonths = input.ageMonths ?? ageYears * 12;
  const older = ageMonths >= UTIL_OLDER_FROM_MONTHS;
  const cc = Math.max(0, engineVolumeCc || 0);
  const hp = powerHp != null && Number.isFinite(powerHp) ? powerHp : undefined;
  const ev = isElectric(fuel);

  const powerOk =
    hp == null
      ? true // unknown power: keep льготный for typical budget ICE estimates
      : ev
        ? hp <= RECYCLING_EV_POWER_LIMIT_HP
        : hp <= RECYCLING_POWER_LIMIT_HP;

  const volumeOk = ev || cc <= RECYCLING_VOLUME_LIMIT_CC;

  if (powerOk && volumeOk) {
    return older ? RECYCLING_PREF_OLD : RECYCLING_PREF_NEW;
  }

  const coeff = ev
    ? evUtilsborCoefficient(hp, older)
    : utilsborCoefficient(cc || 2000, hp, older);
  return Math.round(RECYCLING_BASE * coeff);
}

function unifiedDutyUnder3(
  priceRub: number,
  engineVolumeCc: number,
  euroRate: number
): number {
  const valueEuro = priceRub / euroRate;
  const bracket =
    UNDER3_BY_VALUE.find((b) => valueEuro <= b.maxEuro) ??
    UNDER3_BY_VALUE[UNDER3_BY_VALUE.length - 1];
  const adValorem = priceRub * bracket.percent;
  const specific = bracket.minEurPerCc * engineVolumeCc * euroRate;
  return Math.round(Math.max(adValorem, specific));
}

function unifiedDutyByCc(
  engineVolumeCc: number,
  euroRate: number,
  table: { maxCc: number; eurPerCc: number }[]
): number {
  const row = pickRate(table, engineVolumeCc);
  return Math.round(row.eurPerCc * engineVolumeCc * euroRate);
}

/**
 * EV (8703 80): единые ставки do not apply — STP-style estimate
 * (duty ~15% + VAT 20% on value+duty). Excise omitted without reliable kW table.
 */
function estimateElectricStp(priceRub: number): { duty: number; vat: number } {
  const duty = Math.round(priceRub * 0.15);
  const vat = Math.round((priceRub + duty) * 0.2);
  return { duty, vat };
}

export function estimateCustoms(input: CustomsInput): CustomsResult {
  const priceRub = Math.max(0, Number(input.priceRub) || 0);
  const ageYears = Math.max(0, Number(input.ageYears) || 0);
  const ageMonths = Math.max(0, Number(input.ageMonths ?? ageYears * 12) || 0);
  const euroRate = getEuroRate(input.euroRate);
  const fuel = input.fuel;
  const clearanceFee = customsClearanceFee(priceRub);

  let duty = 0;
  let vat = 0;

  if (isElectric(fuel) || input.engineVolumeCc <= 0) {
    const stp = estimateElectricStp(priceRub);
    duty = stp.duty;
    vat = stp.vat;
  } else {
    const cc = Math.max(1, Math.round(input.engineVolumeCc));
    if (ageMonths < DUTY_UNDER3_BELOW_MONTHS) {
      duty = unifiedDutyUnder3(priceRub, cc, euroRate);
    } else if (ageMonths <= DUTY_3_TO_5_MAX_MONTHS) {
      duty = unifiedDutyByCc(cc, euroRate, AGE_3_TO_5_EUR_PER_CC);
    } else {
      duty = unifiedDutyByCc(cc, euroRate, AGE_OVER_5_EUR_PER_CC);
    }
    vat = 0; // included in единая ставка
  }

  const recyclingFee = calculateRecyclingFee({
    ageYears,
    ageMonths,
    engineVolumeCc: input.engineVolumeCc,
    powerHp: input.powerHp,
    fuel,
  });

  const dutyWithClearance = duty + clearanceFee;
  const totalRub = dutyWithClearance + vat + recyclingFee;

  return {
    totalRub,
    breakdown: {
      duty: dutyWithClearance,
      vat,
      recyclingFee,
      clearanceFee,
    },
    source: "tks.ru",
  };
}

export async function calculateCustoms(input: CustomsInput): Promise<CustomsResult> {
  return estimateCustoms(input);
}

export function parseEngineVolumeCc(engineStr: string): number {
  // Accepts "2.0T", "1.5L", "3.0 л"
  const match = String(engineStr || "").match(/(\d+(?:\.\d+)?)\s*[LlTtл]/);
  if (match) return Math.round(parseFloat(match[1]) * 1000);
  return 2000;
}

export function parsePowerHp(powerStr: string): number | undefined {
  // Accepts "245 hp", "245 л.с.", "245 лс"
  const match = String(powerStr || "").match(/(\d+(?:\.\d+)?)\s*(?:hp|л\.?\s*с\.?|лс)/i);
  if (!match) return undefined;
  const n = parseFloat(match[1]);
  return Number.isFinite(n) ? n : undefined;
}

export function carAgeYears(year: number, now = new Date()): number {
  return Math.max(0, now.getFullYear() - year);
}

export type CustomsAgeBand = {
  key: "under3" | "from3to5" | "over5";
  ageYears: number;
  label: string;
  shortLabel: string;
  hint: string;
};

/** Client-facing explanation of how age changes personal-import customs. */
export function getCustomsAgeBand(
  yearOrAge: number,
  opts?: { asAge?: boolean; now?: Date }
): CustomsAgeBand {
  const ageYears = opts?.asAge
    ? Math.max(0, yearOrAge)
    : carAgeYears(yearOrAge, opts?.now);

  if (ageYears < 3) {
    return {
      key: "under3",
      ageYears,
      label: "до 3 лет",
      shortLabel: "до 3 лет",
      hint:
        "Для авто младше 3 лет пошлина считается от стоимости и объёма двигателя (единая ставка). Обычно это самый «дорогой» возрастной коридор по таможне.",
    };
  }
  if (ageYears <= 5) {
    return {
      key: "from3to5",
      ageYears,
      label: "от 3 до 5 лет",
      shortLabel: "3–5 лет",
      hint:
        "Для авто 3–5 лет пошлина идёт от объёма двигателя (€/см³). Часто выгоднее, чем у новых, но утильсбор уже выше льготного «нового».",
    };
  }
  return {
    key: "over5",
    ageYears,
    label: "старше 5 лет",
    shortLabel: "5+ лет",
    hint:
      "Для авто старше 5 лет ставка €/см³ выше, чем в коридоре 3–5 лет. На сайте таможня уже пересчитана под год выпуска этой машины.",
  };
}
