import { buildDemoData, emptyData } from '../src/data/demo';
import { addDays } from '../src/domain/dates';
import { sequentialIdFactory } from '../src/domain/ids';
import { AppData, Ctx, Customer, Doc, DocKind, LineItem, Result } from '../src/domain/types';
import { DocInput } from '../src/domain/documents';

export const TODAY = '2026-03-15';

/** Deterministic context so every assertion about ids, dates and timestamps is stable. */
export function testCtx(today = TODAY, prefix = 'id-'): Ctx {
  const next = sequentialIdFactory(prefix);
  return { now: `${today}T12:00:00.000Z`, today, newId: next };
}

export function baseData(overrides: Partial<AppData> = {}): AppData {
  const data = emptyData('light');
  const customer: Customer = {
    id: 'cus-1',
    name: 'Acme Co',
    email: 'billing@acme.example',
    phone: '',
    address: '1 Test Street',
    notes: '',
    archived: false,
    createdAt: `${TODAY}T09:00:00.000Z`,
  };
  return {
    ...data,
    profile: { ...data.profile, name: 'Test Studio', currency: 'USD' },
    customers: [customer],
    ...overrides,
  };
}

export const demoData = (today = TODAY) => buildDemoData(today);

export function line(description: string, quantityMilli: number, unitPriceCents: number, id = description): LineItem {
  return { id, description, quantityMilli, unitPriceCents };
}

export function docInput(overrides: Partial<DocInput> = {}): DocInput {
  return {
    kind: 'invoice' as DocKind,
    customerId: 'cus-1',
    currency: 'USD',
    issueDate: TODAY,
    dueDate: addDays(TODAY, 14),
    lines: [line('Consulting', 2000, 10_000, 'ln-1')],
    taxBp: 0,
    discountBp: 0,
    notes: '',
    template: 'classic',
    ...overrides,
  };
}

/** Narrows a Result to its success branch, failing the test with the real error message. */
export function expectOk<T extends object>(result: Result<T>): { ok: true } & T {
  if (!result.ok) throw new Error(`expected ok, got error: ${result.error}`);
  return result;
}

export function expectErr<T extends object>(result: Result<T>): string {
  if (result.ok) throw new Error('expected an error, got ok');
  return result.error;
}

export const findDoc = (data: AppData, id: string): Doc => {
  const doc = data.documents.find((d) => d.id === id);
  if (!doc) throw new Error(`document ${id} not found`);
  return doc;
};
