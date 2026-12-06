/**
 * Internal logistics to Vladivostok handoff.
 * Included in client totals via Услуги VED — never shown as its own line.
 */
export const INTERNAL_LOGISTICS_DEFAULTS = {
  /** Chinese auto transport to Ussuriysk customs (RUB). */
  chinaAutoToUssuriyskRub: 50_000,
  /** Chinese export broker VED hires (RUB). */
  chinaExportBrokerRub: 30_000,
  /**
   * RF broker package (RUB, flat): clearance, SVH, SBKTS/EPTS,
   * and transfer from SVH to Vladivostok.
   */
  russiaVladBrokerRub: 80_000,
} as const;

function readNumber(
  publicKey: string | undefined,
  serverKey: string | undefined,
  fallback: number
): number {
  const raw = publicKey ?? serverKey;
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function getInternalLogisticsConfig() {
  return {
    chinaAutoToUssuriyskRub: readNumber(
      process.env.NEXT_PUBLIC_DELIVERY_CHINA_AUTO_TO_USSURIYSK_RUB,
      process.env.DELIVERY_CHINA_AUTO_TO_USSURIYSK_RUB,
      INTERNAL_LOGISTICS_DEFAULTS.chinaAutoToUssuriyskRub
    ),
    chinaExportBrokerRub: readNumber(
      process.env.NEXT_PUBLIC_DELIVERY_CHINA_BROKER_RUB,
      process.env.DELIVERY_CHINA_BROKER_RUB,
      INTERNAL_LOGISTICS_DEFAULTS.chinaExportBrokerRub
    ),
    russiaVladBrokerRub: readNumber(
      process.env.NEXT_PUBLIC_DELIVERY_RUSSIA_VLAD_BROKER_RUB,
      process.env.DELIVERY_RUSSIA_VLAD_BROKER_RUB,
      INTERNAL_LOGISTICS_DEFAULTS.russiaVladBrokerRub
    ),
  };
}

/** China leg: auto to Ussuriysk + export broker. */
export function getChinaLogisticsCost(): number {
  const c = getInternalLogisticsConfig();
  return c.chinaAutoToUssuriyskRub + c.chinaExportBrokerRub;
}

/** Full internal package to Vlad (baked into Услуги VED, not itemized). */
export function getVladivostokPackageCost(): number {
  return getChinaLogisticsCost() + getInternalLogisticsConfig().russiaVladBrokerRub;
}
