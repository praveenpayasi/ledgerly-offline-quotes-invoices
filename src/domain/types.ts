/**
 * Shared domain types. Everything here is plain data: no React, no storage, no I/O.
 * Money is stored in integer cents and quantities in integer thousandths ("milli")
 * so that arithmetic never touches binary floating point.
 */

export type Currency = 'USD' | 'INR' | 'EUR';
export const CURRENCIES: readonly Currency[] = ['USD', 'INR', 'EUR'] as const;

export type DocKind = 'estimate' | 'invoice';
export type DocStatus = 'draft' | 'issued' | 'paid' | 'void';
/** `overdue` is never stored; it is derived from an issued, unpaid invoice past its due date. */
export type DisplayStatus = DocStatus | 'overdue';
export type Template = 'classic' | 'modern';
export type ThemeMode = 'light' | 'dark' | 'system';
export type Language = 'en' | 'hi' | 'es';

export interface Party {
  name: string;
  email: string;
  address: string;
}

export interface BusinessProfile extends Party {
  currency: Currency;
  invoicePrefix: string;
  estimatePrefix: string;
  nextInvoiceNumber: number;
  nextEstimateNumber: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  archived: boolean;
  createdAt: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  description: string;
  unitPriceCents: number;
}

export interface LineItem {
  id: string;
  description: string;
  /** Quantity x 1000. `1500` means 1.5 units. */
  quantityMilli: number;
  unitPriceCents: number;
}

export interface Totals {
  subtotalCents: number;
  discountCents: number;
  taxableCents: number;
  taxCents: number;
  totalCents: number;
}

/**
 * A document is a quote (estimate) or an invoice.
 *
 * `customer` and `business` are *snapshots*, not references. Once a document is issued
 * these are frozen, so later edits to a client record or the business profile never
 * rewrite history on a document the customer has already received.
 */
export interface Doc {
  id: string;
  kind: DocKind;
  /** Empty while draft; allocated exactly once at issue time. */
  number: string;
  status: DocStatus;
  currency: Currency;
  issueDate: string;
  dueDate: string;
  customerId: string;
  customer: Party;
  business: Party;
  lines: LineItem[];
  /** Tax rate in basis points. 1850 means 18.50%. */
  taxBp: number;
  /** Discount rate in basis points, applied to the subtotal before tax. */
  discountBp: number;
  notes: string;
  template: Template;
  totals: Totals;
  createdAt: string;
  updatedAt: string;
  issuedAt?: string;
  paidAt?: string;
  /** Set on an invoice created from an estimate. */
  sourceEstimateId?: string;
  /** Set on an estimate that has already been converted; makes conversion idempotent. */
  convertedInvoiceId?: string;
}

export interface AppData {
  profile: BusinessProfile;
  customers: Customer[];
  catalog: CatalogItem[];
  documents: Doc[];
  theme: ThemeMode;
  /** Persisted UI and printable-document language. Existing data defaults to English. */
  language: Language;
  /** True while the bundled demo dataset is still in place and untouched by a reset. */
  sampleData: boolean;
}

/** Bounded record counts. This is a local-snapshot store, not a database. */
export const LIMITS = {
  customers: 500,
  catalog: 500,
  documents: 2000,
  lines: 100,
  text: 200,
  notes: 2000,
  address: 500,
} as const;

export const MAX_QTY_MILLI = 100_000_000; // 100,000.000 units
export const MAX_PRICE_CENTS = 100_000_000; // 1,000,000.00
export const MAX_BP = 10_000; // 100.00%

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

/** Ambient values injected into pure functions so they stay deterministic and testable. */
export interface Ctx {
  /** ISO timestamp. */
  now: string;
  /** Local calendar date, YYYY-MM-DD. */
  today: string;
  newId: () => string;
}
