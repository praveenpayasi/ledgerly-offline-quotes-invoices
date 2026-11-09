import { monthKey, recentMonths } from './dates';
import { displayStatus } from './documents';
import { AppData, Currency, Doc, DocStatus } from './types';

export interface MonthBucket {
  key: string;
  paidCents: number;
  issuedCents: number;
}

export interface CurrencySummary {
  currency: Currency;
  /** Issued (including overdue) invoices that are not yet paid or void. */
  outstandingCents: number;
  overdueCents: number;
  /** Paid invoices, all time. */
  paidCents: number;
  /** Paid invoices inside the charted window. */
  paidRecentCents: number;
  draftCount: number;
  overdueCount: number;
  outstandingCount: number;
  months: MonthBucket[];
}

export interface DashboardSummary {
  /** One entry per currency that actually has invoice activity. Never summed across currencies. */
  byCurrency: CurrencySummary[];
  /** Currency shown first: the business default when present, otherwise the busiest. */
  primary: CurrencySummary | null;
  estimateCount: number;
  openEstimateCount: number;
  documentCount: number;
  customerCount: number;
}

const emptySummary = (currency: Currency, months: string[]): CurrencySummary => ({
  currency,
  outstandingCents: 0,
  overdueCents: 0,
  paidCents: 0,
  paidRecentCents: 0,
  draftCount: 0,
  overdueCount: 0,
  outstandingCount: 0,
  months: months.map((key) => ({ key, paidCents: 0, issuedCents: 0 })),
});

/**
 * Aggregates invoices per currency.
 *
 * Mixing currencies in one total would be plainly wrong, and converting them would
 * need an FX rate this app deliberately does not have (no network, no paid APIs).
 * So every figure is reported inside its own currency bucket and the UI shows a
 * selector when more than one bucket exists.
 */
export function summarize(data: AppData, today: string, monthCount = 6): DashboardSummary {
  const months = recentMonths(today, monthCount);
  const monthIndex = new Map(months.map((m, i) => [m, i]));
  const buckets = new Map<Currency, CurrencySummary>();

  const bucketFor = (currency: Currency): CurrencySummary => {
    let b = buckets.get(currency);
    if (!b) {
      b = emptySummary(currency, months);
      buckets.set(currency, b);
    }
    return b;
  };

  let estimateCount = 0;
  let openEstimateCount = 0;

  for (const doc of data.documents) {
    if (doc.kind === 'estimate') {
      estimateCount += 1;
      if (doc.status !== 'void' && !doc.convertedInvoiceId) openEstimateCount += 1;
      continue;
    }
    const b = bucketFor(doc.currency);
    const status = displayStatus(doc, today);
    const idx = monthIndex.get(monthKey(doc.issueDate));

    if (status === 'draft') {
      b.draftCount += 1;
      continue;
    }
    if (status === 'void') continue;

    if (status === 'paid') {
      b.paidCents += doc.totals.totalCents;
      if (idx !== undefined) {
        const bucket = b.months[idx];
        if (bucket) {
          bucket.paidCents += doc.totals.totalCents;
          b.paidRecentCents += doc.totals.totalCents;
        }
      }
      continue;
    }

    // issued or overdue -> still owed
    b.outstandingCents += doc.totals.totalCents;
    b.outstandingCount += 1;
    if (status === 'overdue') {
      b.overdueCents += doc.totals.totalCents;
      b.overdueCount += 1;
    }
    if (idx !== undefined) {
      const bucket = b.months[idx];
      if (bucket) bucket.issuedCents += doc.totals.totalCents;
    }
  }

  const byCurrency = [...buckets.values()].sort(
    (a, b) => b.outstandingCents + b.paidCents - (a.outstandingCents + a.paidCents) || a.currency.localeCompare(b.currency),
  );

  const preferred = byCurrency.find((b) => b.currency === data.profile.currency);
  const primary = preferred ?? byCurrency[0] ?? emptySummary(data.profile.currency, months);

  return {
    byCurrency,
    primary,
    estimateCount,
    openEstimateCount,
    documentCount: data.documents.length,
    customerCount: data.customers.filter((c) => !c.archived).length,
  };
}

export const recentDocuments = (data: AppData, count: number): Doc[] =>
  [...data.documents].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, count);

export const countByStatus = (data: AppData, status: DocStatus): number =>
  data.documents.filter((d) => d.status === status).length;
