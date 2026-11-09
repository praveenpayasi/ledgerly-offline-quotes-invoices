import { Currency, LineItem, MAX_BP, MAX_PRICE_CENTS, MAX_QTY_MILLI, Totals } from './types';

/**
 * Half-up integer division for non-negative operands.
 *
 * BigInt is used because `quantityMilli * unitPriceCents` can exceed 2^53 at the
 * documented bounds (1e8 * 1e8 = 1e16), where Number arithmetic silently loses
 * precision. `(n*2 + d) / (d*2)` is the standard half-up trick under truncating
 * BigInt division.
 */
export function divRoundHalfUp(n: bigint, d: bigint): bigint {
  if (d <= 0n) throw new RangeError('divRoundHalfUp: divisor must be positive');
  if (n < 0n) throw new RangeError('divRoundHalfUp: negative operands are not supported');
  return (n * 2n + d) / (d * 2n);
}

export const lineAmountCents = (quantityMilli: number, unitPriceCents: number): number =>
  Number(divRoundHalfUp(BigInt(quantityMilli) * BigInt(unitPriceCents), 1000n));

export const percentOfCents = (cents: number, bp: number): number =>
  Number(divRoundHalfUp(BigInt(cents) * BigInt(bp), 10000n));

/**
 * Discount applies to the subtotal first, then tax applies to the discounted amount.
 * Each line is rounded before summing, which is what a human reading the PDF expects:
 * the printed line amounts add up to the printed subtotal exactly.
 */
export function calcTotals(
  lines: readonly Pick<LineItem, 'quantityMilli' | 'unitPriceCents'>[],
  taxBp: number,
  discountBp: number,
): Totals {
  const subtotalCents = lines.reduce((s, l) => s + lineAmountCents(l.quantityMilli, l.unitPriceCents), 0);
  const discountCents = percentOfCents(subtotalCents, discountBp);
  const taxableCents = subtotalCents - discountCents;
  const taxCents = percentOfCents(taxableCents, taxBp);
  return { subtotalCents, discountCents, taxableCents, taxCents, totalCents: taxableCents + taxCents };
}

/**
 * Parses a plain decimal string into an integer scaled by 10^decimals.
 * Rejects exponents, signs, blank input and more precision than the scale allows,
 * so "1e3", "-5", "" and "1.005" (as money) never silently become a wrong number.
 */
export function parseScaled(input: string, decimals: number): number | null {
  const s = input.trim().replace(/,/g, '');
  const m = /^(\d{1,12})(?:\.(\d+))?$/.exec(s);
  if (!m) return null;
  const whole = m[1] ?? '';
  const frac = m[2] ?? '';
  if (frac.length > decimals) return null;
  return Number(whole + frac.padEnd(decimals, '0'));
}

/** Quantity supports 3 decimals and must be greater than zero. */
export function parseQuantity(input: string): number | null {
  const v = parseScaled(input, 3);
  return v !== null && v > 0 && v <= MAX_QTY_MILLI ? v : null;
}

/** Price supports 2 decimals. Zero is allowed (free line, bundled item). */
export function parseMoney(input: string): number | null {
  const v = parseScaled(input, 2);
  return v !== null && v <= MAX_PRICE_CENTS ? v : null;
}

/** Percent with up to 2 decimals to basis points (12.5 -> 1250). Blank means 0. */
export function parsePercent(input: string): number | null {
  if (input.trim() === '') return 0;
  const v = parseScaled(input, 2);
  return v !== null && v <= MAX_BP ? v : null;
}

const trimZeros = (s: string) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);

export const formatQuantity = (milli: number) => trimZeros((milli / 1000).toFixed(3));
export const formatMoneyInput = (cents: number) => (cents / 100).toFixed(2);
export const formatPercent = (bp: number) => (bp === 0 ? '' : trimZeros((bp / 100).toFixed(2)));
export const formatPercentLabel = (bp: number) => `${trimZeros((bp / 100).toFixed(2))}%`;

const LOCALES: Record<Currency, string> = { USD: 'en-US', INR: 'en-IN', EUR: 'de-DE' };
export const CURRENCY_SYMBOLS: Record<Currency, string> = { USD: '$', INR: '\u20B9', EUR: '\u20AC' };

/**
 * `Intl` is available in Hermes and on web, but the fallback keeps the PDF and the
 * UI readable on any runtime where the full ICU data set is missing.
 */
export function formatMoney(cents: number, currency: Currency): string {
  try {
    return new Intl.NumberFormat(LOCALES[currency], { style: 'currency', currency }).format(cents / 100);
  } catch {
    return `${CURRENCY_SYMBOLS[currency]}${(cents / 100).toFixed(2)}`;
  }
}

/** Short form for dense dashboard tiles: 12.3k, 1.2M. */
export function formatMoneyShort(cents: number, currency: Currency): string {
  const units = Math.abs(cents) / 100;
  if (units < 10_000) return formatMoney(cents, currency);
  const sym = CURRENCY_SYMBOLS[currency];
  const sign = cents < 0 ? '-' : '';
  if (units < 1_000_000) return `${sign}${sym}${(units / 1000).toFixed(1)}k`;
  return `${sign}${sym}${(units / 1_000_000).toFixed(1)}M`;
}
