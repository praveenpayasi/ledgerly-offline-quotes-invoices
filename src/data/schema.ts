import { calcTotals } from '../domain/money';
import {
  AppData,
  BusinessProfile,
  CatalogItem,
  CURRENCIES,
  Currency,
  Customer,
  Doc,
  DocKind,
  DocStatus,
  LIMITS,
  Language,
  LineItem,
  MAX_BP,
  MAX_PRICE_CENTS,
  MAX_QTY_MILLI,
  Party,
  Result,
  Template,
  ThemeMode,
  Totals,
} from '../domain/types';

/**
 * Runtime validation for anything crossing a trust boundary: the on-device snapshot
 * (which can be corrupted, truncated or written by an older build) and user-supplied
 * backup files.
 *
 * TypeScript types vanish at runtime, so `JSON.parse` returns `any` and every field
 * has to be checked before it is allowed into state. The parser is strict and total:
 * it either returns a fully normalized `AppData` or an error string. There is no
 * partial restore, because half-restored books are worse than a clear failure.
 */

export const SCHEMA_VERSION = 1;

export interface Envelope {
  schemaVersion: number;
  app: 'ledgerly';
  savedAt: string;
  data: AppData;
}

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

class SchemaError extends Error {}

const bail = (path: string, why: string): never => {
  throw new SchemaError(`${path}: ${why}`);
};

const str = (v: unknown, path: string, max: number): string => {
  if (typeof v !== 'string') return bail(path, 'expected a string');
  if (v.length > max) return bail(path, `longer than ${max} characters`);
  return v;
};

const optStr = (v: unknown, path: string, max: number): string => (v === undefined || v === null ? '' : str(v, path, max));

const int = (v: unknown, path: string, min: number, max: number): number => {
  if (typeof v !== 'number' || !Number.isInteger(v)) return bail(path, 'expected a whole number');
  if (v < min || v > max) return bail(path, `out of range (${min}-${max})`);
  return v;
};

const bool = (v: unknown, path: string): boolean => {
  if (typeof v !== 'boolean') return bail(path, 'expected true or false');
  return v;
};

const arr = (v: unknown, path: string, max: number): unknown[] => {
  if (!Array.isArray(v)) return bail(path, 'expected a list');
  if (v.length > max) return bail(path, `more than ${max} entries`);
  return v;
};

const oneOf = <T extends string>(v: unknown, path: string, allowed: readonly T[]): T => {
  if (typeof v !== 'string' || !allowed.includes(v as T)) return bail(path, `expected one of ${allowed.join(', ')}`);
  return v as T;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const date = (v: unknown, path: string): string => {
  const s = str(v, path, 10);
  if (!DATE_RE.test(s)) return bail(path, 'expected a YYYY-MM-DD date');
  return s;
};

const timestamp = (v: unknown, path: string, fallback: string): string => {
  if (v === undefined || v === null) return fallback;
  const s = str(v, path, 40);
  return Number.isNaN(Date.parse(s)) ? bail(path, 'expected an ISO timestamp') : s;
};

const optTimestamp = (v: unknown, path: string): string | undefined => {
  if (v === undefined || v === null) return undefined;
  return timestamp(v, path, '');
};

const optId = (v: unknown, path: string): string | undefined => {
  if (v === undefined || v === null || v === '') return undefined;
  return str(v, path, 64);
};

const party = (v: unknown, path: string): Party => {
  if (!isObj(v)) return bail(path, 'expected an object');
  return {
    name: optStr(v.name, `${path}.name`, LIMITS.text),
    email: optStr(v.email, `${path}.email`, 254),
    address: optStr(v.address, `${path}.address`, LIMITS.address),
  };
};

const PREFIX_RE = /^[A-Za-z0-9][A-Za-z0-9-]{0,9}$/;

function parseProfile(v: unknown, path: string): BusinessProfile {
  if (!isObj(v)) return bail(path, 'expected an object');
  const base = party(v, path);
  const invoicePrefix = optStr(v.invoicePrefix, `${path}.invoicePrefix`, 10) || 'INV';
  const estimatePrefix = optStr(v.estimatePrefix, `${path}.estimatePrefix`, 10) || 'EST';
  if (!PREFIX_RE.test(invoicePrefix)) bail(`${path}.invoicePrefix`, 'invalid prefix');
  if (!PREFIX_RE.test(estimatePrefix)) bail(`${path}.estimatePrefix`, 'invalid prefix');
  if (!base.name) bail(`${path}.name`, 'a business name is required');
  return {
    ...base,
    currency: oneOf<Currency>(v.currency, `${path}.currency`, CURRENCIES),
    invoicePrefix,
    estimatePrefix,
    nextInvoiceNumber: int(v.nextInvoiceNumber, `${path}.nextInvoiceNumber`, 1, 999_999),
    nextEstimateNumber: int(v.nextEstimateNumber, `${path}.nextEstimateNumber`, 1, 999_999),
  };
}

function parseCustomer(v: unknown, path: string, now: string): Customer {
  if (!isObj(v)) return bail(path, 'expected an object');
  const name = str(v.name, `${path}.name`, LIMITS.text);
  if (!name.trim()) bail(`${path}.name`, 'a client name is required');
  return {
    id: str(v.id, `${path}.id`, 64),
    name,
    email: optStr(v.email, `${path}.email`, 254),
    phone: optStr(v.phone, `${path}.phone`, 40),
    address: optStr(v.address, `${path}.address`, LIMITS.address),
    notes: optStr(v.notes, `${path}.notes`, LIMITS.notes),
    archived: v.archived === undefined ? false : bool(v.archived, `${path}.archived`),
    createdAt: timestamp(v.createdAt, `${path}.createdAt`, now),
  };
}

function parseCatalogItem(v: unknown, path: string): CatalogItem {
  if (!isObj(v)) return bail(path, 'expected an object');
  const name = str(v.name, `${path}.name`, LIMITS.text);
  if (!name.trim()) bail(`${path}.name`, 'an item name is required');
  return {
    id: str(v.id, `${path}.id`, 64),
    name,
    description: optStr(v.description, `${path}.description`, LIMITS.text),
    unitPriceCents: int(v.unitPriceCents, `${path}.unitPriceCents`, 0, MAX_PRICE_CENTS),
  };
}

function parseLine(v: unknown, path: string): LineItem {
  if (!isObj(v)) return bail(path, 'expected an object');
  return {
    id: str(v.id, `${path}.id`, 64),
    description: optStr(v.description, `${path}.description`, LIMITS.text),
    quantityMilli: int(v.quantityMilli, `${path}.quantityMilli`, 1, MAX_QTY_MILLI),
    unitPriceCents: int(v.unitPriceCents, `${path}.unitPriceCents`, 0, MAX_PRICE_CENTS),
  };
}

function parseTotals(v: unknown, path: string, lines: LineItem[], taxBp: number, discountBp: number): Totals {
  const recomputed = calcTotals(lines, taxBp, discountBp);
  if (!isObj(v)) return recomputed;
  // Stored totals are a cache of a pure function. If a file disagrees with the
  // arithmetic, the arithmetic wins -- an imported file must never be able to claim
  // a total that its own line items do not produce.
  return recomputed;
}

function parseDoc(v: unknown, path: string, now: string): Doc {
  if (!isObj(v)) return bail(path, 'expected an object');
  const status = oneOf<DocStatus>(v.status, `${path}.status`, ['draft', 'issued', 'paid', 'void']);
  const kind = oneOf<DocKind>(v.kind, `${path}.kind`, ['estimate', 'invoice']);
  const number = optStr(v.number, `${path}.number`, 40);
  if (status !== 'draft' && !number) bail(`${path}.number`, 'an issued document must have a number');
  if (status === 'paid' && kind !== 'invoice') bail(`${path}.status`, 'only invoices can be paid');

  const lines = arr(v.lines, `${path}.lines`, LIMITS.lines).map((l, i) => parseLine(l, `${path}.lines[${i}]`));
  if (lines.length === 0) bail(`${path}.lines`, 'at least one line item is required');

  const taxBp = int(v.taxBp, `${path}.taxBp`, 0, MAX_BP);
  const discountBp = int(v.discountBp, `${path}.discountBp`, 0, MAX_BP);
  const issueDate = date(v.issueDate, `${path}.issueDate`);
  const dueDate = date(v.dueDate, `${path}.dueDate`);
  if (dueDate < issueDate) bail(`${path}.dueDate`, 'due date is before the issue date');

  const createdAt = timestamp(v.createdAt, `${path}.createdAt`, now);

  return {
    id: str(v.id, `${path}.id`, 64),
    kind,
    number,
    status,
    currency: oneOf<Currency>(v.currency, `${path}.currency`, CURRENCIES),
    issueDate,
    dueDate,
    customerId: optStr(v.customerId, `${path}.customerId`, 64),
    customer: party(v.customer, `${path}.customer`),
    business: party(v.business, `${path}.business`),
    lines,
    taxBp,
    discountBp,
    notes: optStr(v.notes, `${path}.notes`, LIMITS.notes),
    template: oneOf<Template>(v.template ?? 'classic', `${path}.template`, ['classic', 'modern']),
    totals: parseTotals(v.totals, `${path}.totals`, lines, taxBp, discountBp),
    createdAt,
    updatedAt: timestamp(v.updatedAt, `${path}.updatedAt`, createdAt),
    issuedAt: optTimestamp(v.issuedAt, `${path}.issuedAt`),
    paidAt: optTimestamp(v.paidAt, `${path}.paidAt`),
    sourceEstimateId: optId(v.sourceEstimateId, `${path}.sourceEstimateId`),
    convertedInvoiceId: optId(v.convertedInvoiceId, `${path}.convertedInvoiceId`),
  };
}

function requireUniqueIds(ids: string[], path: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (!id) bail(path, 'an id is empty');
    if (seen.has(id)) bail(path, `duplicate id "${id}"`);
    seen.add(id);
  }
}

/**
 * Validates an arbitrary value as `AppData`.
 * Returns a normalized copy on success, or a human-readable reason on failure.
 */
export function parseAppData(value: unknown, now = new Date().toISOString()): Result<{ data: AppData }> {
  try {
    if (!isObj(value)) return { ok: false, error: 'Expected a Ledgerly data object' };

    const profile = parseProfile(value.profile, 'profile');
    const customers = arr(value.customers, 'customers', LIMITS.customers).map((c, i) =>
      parseCustomer(c, `customers[${i}]`, now),
    );
    const catalog = arr(value.catalog, 'catalog', LIMITS.catalog).map((c, i) => parseCatalogItem(c, `catalog[${i}]`));
    const documents = arr(value.documents, 'documents', LIMITS.documents).map((d, i) => parseDoc(d, `documents[${i}]`, now));

    requireUniqueIds(customers.map((c) => c.id), 'customers');
    requireUniqueIds(catalog.map((c) => c.id), 'catalog');
    requireUniqueIds(documents.map((d) => d.id), 'documents');

    // Numbering must stay ahead of everything already allocated, otherwise a restored
    // backup would hand out a number that is already printed on a sent invoice.
    const highest = (kind: DocKind, prefix: string): number => {
      let max = 0;
      for (const d of documents) {
        if (d.kind !== kind || !d.number.startsWith(`${prefix}-`)) continue;
        const n = Number(d.number.slice(prefix.length + 1));
        if (Number.isInteger(n) && n > max) max = n;
      }
      return max;
    };
    const normalizedProfile: BusinessProfile = {
      ...profile,
      nextInvoiceNumber: Math.max(profile.nextInvoiceNumber, highest('invoice', profile.invoicePrefix) + 1),
      nextEstimateNumber: Math.max(profile.nextEstimateNumber, highest('estimate', profile.estimatePrefix) + 1),
    };

    const data: AppData = {
      profile: normalizedProfile,
      customers,
      catalog,
      documents,
      theme: oneOf<ThemeMode>(value.theme ?? 'system', 'theme', ['light', 'dark', 'system']),
      language: oneOf<Language>(value.language ?? 'en', 'language', ['en', 'hi', 'es']),
      sampleData: value.sampleData === undefined ? false : bool(value.sampleData, 'sampleData'),
    };
    return { ok: true, data };
  } catch (err) {
    if (err instanceof SchemaError) return { ok: false, error: err.message };
    return { ok: false, error: err instanceof Error ? err.message : 'Unrecognised data' };
  }
}

/** Validates a stored envelope (version + payload). */
export function parseEnvelope(value: unknown, now = new Date().toISOString()): Result<{ envelope: Envelope }> {
  if (!isObj(value)) return { ok: false, error: 'Expected a Ledgerly backup object' };
  const version = value.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'Missing or invalid schemaVersion' };
  }
  if (version > SCHEMA_VERSION) {
    return {
      ok: false,
      error: `This file was written by a newer version of Ledgerly (schema ${version}). Update the app first.`,
    };
  }
  if (value.app !== undefined && value.app !== 'ledgerly') {
    return { ok: false, error: 'This file was not produced by Ledgerly' };
  }
  const parsed = parseAppData(value.data, now);
  if (!parsed.ok) return parsed;
  return {
    ok: true,
    envelope: {
      schemaVersion: SCHEMA_VERSION,
      app: 'ledgerly',
      savedAt: typeof value.savedAt === 'string' ? value.savedAt : now,
      data: parsed.data,
    },
  };
}

export const makeEnvelope = (data: AppData, now: string): Envelope => ({
  schemaVersion: SCHEMA_VERSION,
  app: 'ledgerly',
  savedAt: now,
  data,
});
