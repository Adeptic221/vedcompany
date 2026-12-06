/** Client pricing: VED fee is a separate "services" line, never baked into CNY. */
export const CBR_RATE_BUFFER = 0.015; // +1.5% over CBR (in working rate)

/**
 * Stepped "Услуги VED" on car cost before customs.
 * Marginal brackets so the fee never drops when the car gets more expensive:
 * - up to 3M: 13%
 * - from 3M to 6M: 10% on the part above 3M
 * - above 6M: 7% on the part above 6M, total fee capped
 * Client total also adds internal Vlad package (China logistics + brokers)
 * inside this same line — never itemized.
 * Never label this as margin or profit for the client.
 */
export const VED_TIER_FIRST_RUB = 3_000_000;
export const VED_TIER_SECOND_RUB = 6_000_000;
export const VED_RATE_UP_TO_3M = 0.13;
export const VED_RATE_3M_TO_6M = 0.1;
export const VED_RATE_ABOVE_6M = 0.07;
export const VED_SERVICES_FEE_CAP_RUB = 1_200_000;

/** Base rate (cars up to 3M). Kept for older callers. */
export const VED_SERVICES_RATE = VED_RATE_UP_TO_3M;

/** @deprecated Use getVedServicesFeeFromCost */
export const PROFIT_MARGIN_BEFORE_CUSTOMS = VED_SERVICES_RATE;

/** Marginal rate that applies to the last ruble of this car cost. */
export function getVedServicesRate(carCostRub: number): number {
  const cost = Number.isFinite(carCostRub) ? carCostRub : 0;
  if (cost <= VED_TIER_FIRST_RUB) return VED_RATE_UP_TO_3M;
  if (cost <= VED_TIER_SECOND_RUB) return VED_RATE_3M_TO_6M;
  return VED_RATE_ABOVE_6M;
}

/** VED services fee in RUB from car cost (before customs). */
export function getVedServicesFeeFromCost(carCostRub: number): number {
  const cost = Math.max(0, Number.isFinite(carCostRub) ? carCostRub : 0);
  const first = Math.min(cost, VED_TIER_FIRST_RUB);
  const second = Math.min(Math.max(cost - VED_TIER_FIRST_RUB, 0), VED_TIER_SECOND_RUB - VED_TIER_FIRST_RUB);
  const rest = Math.max(cost - VED_TIER_SECOND_RUB, 0);
  const raw = Math.round(
    first * VED_RATE_UP_TO_3M +
      second * VED_RATE_3M_TO_6M +
      rest * VED_RATE_ABOVE_6M
  );
  return Math.min(raw, VED_SERVICES_FEE_CAP_RUB);
}

/** Working FX rate: CBR * (1 + buffer). */
export function applyCbrBuffer(cbrRate: number): number {
  return Math.round(cbrRate * (1 + CBR_RATE_BUFFER) * 100) / 100;
}
