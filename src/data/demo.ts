import { addDays } from '../domain/dates';
import { docNumber } from '../domain/documents';
import { sequentialIdFactory } from '../domain/ids';
import { calcTotals } from '../domain/money';
import { AppData, BusinessProfile, CatalogItem, Currency, Customer, Doc, LineItem, Party } from '../domain/types';

/**
 * The bundled demo dataset.
 *
 * Deterministic by construction: ids come from a counter, every date is derived from
 * the `today` argument, and no `Math.random()` or wall clock is read. That means a
 * reset always produces byte-identical data for a given day, which is what makes the
 * demo/reset tests meaningful and keeps screenshots reproducible.
 *
 * Everything here is obviously synthetic. "Alder Studio" and its clients are invented.
 */

export const DEMO_BUSINESS_NAME = 'Alder Studio';

const demoProfile = (): BusinessProfile => ({
  name: DEMO_BUSINESS_NAME,
  email: 'studio@alder.example',
  address: '18 Kiln Lane\nBristol BS1 4TR\nUnited Kingdom',
  currency: 'USD',
  invoicePrefix: 'INV',
  estimatePrefix: 'EST',
  nextInvoiceNumber: 1,
  nextEstimateNumber: 1,
});

export function emptyProfile(currency: Currency = 'USD'): BusinessProfile {
  return {
    name: 'My Business',
    email: '',
    address: '',
    currency,
    invoicePrefix: 'INV',
    estimatePrefix: 'EST',
    nextInvoiceNumber: 1,
    nextEstimateNumber: 1,
  };
}

/** A clean book: no clients, no catalog, no documents, demo flag off. */
export function emptyData(
  theme: AppData['theme'] = 'system',
  language: AppData['language'] = 'en',
): AppData {
  return { profile: emptyProfile(), customers: [], catalog: [], documents: [], theme, language, sampleData: false };
}

/**
 * Projects a customer or profile down to the three fields a document snapshot may hold.
 * Spreading the whole record here would leak private notes, archive flags, ids and the
 * numbering counters into every document (and therefore into every exported backup).
 */
const party = (p: Party): Party => ({ name: p.name, email: p.email, address: p.address });

interface DemoDocSpec {
  kind: Doc['kind'];
  status: Doc['status'];
  customerIndex: number;
  currency: Currency;
  issueOffset: number;
  termDays: number;
  taxBp: number;
  discountBp: number;
  notes: string;
  template: Doc['template'];
  lines: { description: string; quantityMilli: number; unitPriceCents: number }[];
  converted?: boolean;
}

const DEMO_CUSTOMERS: Omit<Customer, 'id' | 'createdAt'>[] = [
  {
    name: 'Northwind Bakery',
    email: 'ops@northwind-bakery.example',
    phone: '+1 555 0142',
    address: '221 Mill Road\nPortland, OR 97201',
    notes: 'Sample client. Prefers invoices on the 1st.',
    archived: false,
  },
  {
    name: 'Harbour & Vine',
    email: 'accounts@harbourvine.example',
    phone: '+1 555 0119',
    address: '4 Quay Street\nSeattle, WA 98101',
    notes: 'Sample client. Net 30 terms agreed.',
    archived: false,
  },
  {
    name: 'Meridian Yoga',
    email: 'hello@meridianyoga.example',
    phone: '+44 20 7946 0210',
    address: '9 Albert Terrace\nLondon NW1 7SU',
    notes: 'Sample client. Invoiced in EUR.',
    archived: false,
  },
  {
    name: 'Copperleaf Design',
    email: 'studio@copperleaf.example',
    phone: '+91 80 4000 1122',
    address: '12 Residency Road\nBengaluru 560025',
    notes: 'Sample client. Invoiced in INR.',
    archived: false,
  },
  {
    name: 'Ridgeview Dental',
    email: '',
    phone: '+1 555 0188',
    address: '77 Ridgeview Ave\nDenver, CO 80205',
    notes: 'Sample client. Archived example.',
    archived: true,
  },
];

const DEMO_CATALOG: Omit<CatalogItem, 'id'>[] = [
  { name: 'Brand identity sprint', description: 'Two-week identity workshop and delivery', unitPriceCents: 320_000 },
  { name: 'Website design (per page)', description: 'Responsive page design with one revision round', unitPriceCents: 48_000 },
  { name: 'Consulting hour', description: 'Senior consulting, billed hourly', unitPriceCents: 14_500 },
  { name: 'Photo retouching', description: 'Per image, colour and blemish correction', unitPriceCents: 3_750 },
  { name: 'Monthly care plan', description: 'Hosting, backups and small content edits', unitPriceCents: 19_900 },
];

const DEMO_DOCS: DemoDocSpec[] = [
  {
    kind: 'invoice', status: 'paid', customerIndex: 0, currency: 'USD', issueOffset: -96, termDays: 14,
    taxBp: 850, discountBp: 0, template: 'classic', notes: 'Thank you for your business.',
    lines: [
      { description: 'Brand identity sprint', quantityMilli: 1000, unitPriceCents: 320_000 },
      { description: 'Consulting hour', quantityMilli: 6500, unitPriceCents: 14_500 },
    ],
  },
  {
    kind: 'invoice', status: 'paid', customerIndex: 1, currency: 'USD', issueOffset: -64, termDays: 30,
    taxBp: 850, discountBp: 500, template: 'modern', notes: 'Includes the agreed 5% retainer discount.',
    lines: [
      { description: 'Website design (per page)', quantityMilli: 9000, unitPriceCents: 48_000 },
      { description: 'Photo retouching', quantityMilli: 24_000, unitPriceCents: 3_750 },
    ],
  },
  {
    kind: 'invoice', status: 'paid', customerIndex: 0, currency: 'USD', issueOffset: -34, termDays: 14,
    taxBp: 850, discountBp: 0, template: 'classic', notes: '',
    lines: [{ description: 'Monthly care plan', quantityMilli: 1000, unitPriceCents: 19_900 }],
  },
  {
    kind: 'invoice', status: 'issued', customerIndex: 1, currency: 'USD', issueOffset: -40, termDays: 14,
    taxBp: 850, discountBp: 0, template: 'classic', notes: 'Payment by bank transfer, details on request.',
    lines: [
      { description: 'Consulting hour', quantityMilli: 12_250, unitPriceCents: 14_500 },
      { description: 'Website design (per page)', quantityMilli: 2000, unitPriceCents: 48_000 },
    ],
  },
  {
    kind: 'invoice', status: 'issued', customerIndex: 0, currency: 'USD', issueOffset: -6, termDays: 21,
    taxBp: 850, discountBp: 0, template: 'modern', notes: '',
    lines: [
      { description: 'Monthly care plan', quantityMilli: 1000, unitPriceCents: 19_900 },
      { description: 'Photo retouching', quantityMilli: 8500, unitPriceCents: 3_750 },
    ],
  },
  {
    kind: 'invoice', status: 'issued', customerIndex: 2, currency: 'EUR', issueOffset: -20, termDays: 30,
    taxBp: 2000, discountBp: 0, template: 'modern', notes: 'VAT shown for illustration only.',
    lines: [{ description: 'Website design (per page)', quantityMilli: 4000, unitPriceCents: 42_000 }],
  },
  {
    kind: 'invoice', status: 'paid', customerIndex: 3, currency: 'INR', issueOffset: -52, termDays: 15,
    taxBp: 1800, discountBp: 0, template: 'classic', notes: 'Sample INR invoice.',
    lines: [{ description: 'Consulting hour', quantityMilli: 18_000, unitPriceCents: 650_000 }],
  },
  {
    kind: 'invoice', status: 'draft', customerIndex: 1, currency: 'USD', issueOffset: 0, termDays: 14,
    taxBp: 850, discountBp: 0, template: 'classic', notes: 'Draft - not sent yet.',
    lines: [{ description: 'Consulting hour', quantityMilli: 3000, unitPriceCents: 14_500 }],
  },
  {
    kind: 'invoice', status: 'void', customerIndex: 0, currency: 'USD', issueOffset: -74, termDays: 14,
    taxBp: 850, discountBp: 0, template: 'classic', notes: 'Raised in error, replaced by the next invoice.',
    lines: [{ description: 'Consulting hour', quantityMilli: 1000, unitPriceCents: 14_500 }],
  },
  {
    kind: 'estimate', status: 'issued', customerIndex: 2, currency: 'EUR', issueOffset: -12, termDays: 30,
    taxBp: 2000, discountBp: 0, template: 'modern', notes: 'Valid for 30 days.',
    lines: [
      { description: 'Brand identity sprint', quantityMilli: 1000, unitPriceCents: 295_000 },
      { description: 'Website design (per page)', quantityMilli: 6000, unitPriceCents: 42_000 },
    ],
  },
  {
    kind: 'estimate', status: 'issued', customerIndex: 1, currency: 'USD', issueOffset: -70, termDays: 30,
    taxBp: 850, discountBp: 500, template: 'modern', notes: 'Accepted and converted to an invoice.',
    converted: true,
    lines: [
      { description: 'Website design (per page)', quantityMilli: 9000, unitPriceCents: 48_000 },
      { description: 'Photo retouching', quantityMilli: 24_000, unitPriceCents: 3_750 },
    ],
  },
  {
    kind: 'estimate', status: 'draft', customerIndex: 0, currency: 'USD', issueOffset: -1, termDays: 30,
    taxBp: 850, discountBp: 0, template: 'classic', notes: 'Rough scope, pending confirmation.',
    lines: [{ description: 'Brand identity sprint', quantityMilli: 1000, unitPriceCents: 340_000 }],
  },
];

/**
 * Builds the demo book for a given day.
 * `today` keeps the data honest relative to "now": some invoices land overdue,
 * some are paid, one is due soon.
 */
export function buildDemoData(
  today: string,
  theme: AppData['theme'] = 'system',
  language: AppData['language'] = 'en',
): AppData {
  const customerId = sequentialIdFactory('cus-');
  const catalogId = sequentialIdFactory('cat-');
  const docId = sequentialIdFactory('doc-');
  const lineId = sequentialIdFactory('ln-');

  const profile = demoProfile();
  const stamp = (offset: number) => `${addDays(today, offset)}T09:00:00.000Z`;

  const customers: Customer[] = DEMO_CUSTOMERS.map((c, i) => ({
    ...c,
    id: customerId(),
    createdAt: stamp(-120 + i * 3),
  }));

  const catalog: CatalogItem[] = DEMO_CATALOG.map((c) => ({ ...c, id: catalogId() }));

  let nextInvoice = 1;
  let nextEstimate = 1;
  const documents: Doc[] = [];
  const convertedPairs: { estimateId: string; invoiceIndex: number }[] = [];

  DEMO_DOCS.forEach((spec) => {
    const customer = customers[spec.customerIndex] ?? customers[0];
    if (!customer) return;
    const issueDate = addDays(today, spec.issueOffset);
    const lines: LineItem[] = spec.lines.map((l) => ({ ...l, id: lineId() }));
    const isDraft = spec.status === 'draft';
    const isInvoice = spec.kind === 'invoice';
    let number = '';
    if (!isDraft) {
      if (isInvoice) {
        number = docNumber(profile.invoicePrefix, nextInvoice);
        nextInvoice += 1;
      } else {
        number = docNumber(profile.estimatePrefix, nextEstimate);
        nextEstimate += 1;
      }
    }
    const id = docId();
    const doc: Doc = {
      id,
      kind: spec.kind,
      number,
      status: spec.status,
      currency: spec.currency,
      issueDate,
      dueDate: addDays(issueDate, spec.termDays),
      customerId: customer.id,
      customer: party(customer),
      business: party(profile),
      lines,
      taxBp: spec.taxBp,
      discountBp: spec.discountBp,
      notes: spec.notes,
      template: spec.template,
      totals: calcTotals(lines, spec.taxBp, spec.discountBp),
      createdAt: stamp(spec.issueOffset),
      updatedAt: stamp(spec.issueOffset),
      issuedAt: isDraft ? undefined : stamp(spec.issueOffset),
      paidAt: spec.status === 'paid' ? stamp(spec.issueOffset + Math.min(spec.termDays, 9)) : undefined,
      // Declared explicitly so a demo document has the same key set as a parsed one.
      sourceEstimateId: undefined,
      convertedInvoiceId: undefined,
    };
    documents.push(doc);
    if (spec.converted) convertedPairs.push({ estimateId: id, invoiceIndex: 1 });
  });

  // Link the accepted sample estimate to the invoice it produced, so the conversion
  // flow already has a realistic "already converted" example.
  for (const pair of convertedPairs) {
    const estimate = documents.find((d) => d.id === pair.estimateId);
    const invoice = documents[pair.invoiceIndex];
    if (estimate && invoice) {
      estimate.convertedInvoiceId = invoice.id;
      invoice.sourceEstimateId = estimate.id;
    }
  }

  documents.sort((a, b) => b.issueDate.localeCompare(a.issueDate) || b.id.localeCompare(a.id));

  return {
    profile: { ...profile, nextInvoiceNumber: nextInvoice, nextEstimateNumber: nextEstimate },
    customers,
    catalog,
    documents,
    theme,
    language,
    sampleData: true,
  };
}
