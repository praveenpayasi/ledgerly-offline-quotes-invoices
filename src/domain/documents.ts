import { addDays, daysBetween, isValidDate } from './dates';
import { calcTotals, formatMoneyInput, formatPercent, formatQuantity, parseMoney, parsePercent, parseQuantity } from './money';
import {
  AppData,
  BusinessProfile,
  CURRENCIES,
  Ctx,
  Currency,
  DisplayStatus,
  Doc,
  DocKind,
  DocStatus,
  LIMITS,
  LineItem,
  MAX_BP,
  MAX_PRICE_CENTS,
  MAX_QTY_MILLI,
  Party,
  Result,
  Template,
} from './types';

export interface DocInput {
  kind: DocKind;
  customerId: string;
  currency: Currency;
  issueDate: string;
  dueDate: string;
  lines: LineItem[];
  taxBp: number;
  discountBp: number;
  notes: string;
  template: Template;
}

export interface LineForm {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

export interface DocForm {
  kind: DocKind;
  customerId: string;
  currency: Currency;
  issueDate: string;
  dueDate: string;
  lines: LineForm[];
  tax: string;
  discount: string;
  notes: string;
  template: Template;
}

export type FormErrors = Record<string, string>;

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
const partyOf = (p: Party): Party => ({ name: p.name, email: p.email, address: p.address });
const businessParty = (p: BusinessProfile): Party => partyOf(p);

export const prefixFor = (kind: DocKind, profile: BusinessProfile): string =>
  kind === 'invoice' ? profile.invoicePrefix : profile.estimatePrefix;

export const docNumber = (prefix: string, n: number): string => `${prefix}-${String(n).padStart(4, '0')}`;

export const nextNumberFor = (kind: DocKind, profile: BusinessProfile): number =>
  kind === 'invoice' ? profile.nextInvoiceNumber : profile.nextEstimateNumber;

/** Preview of the number a draft will receive, so the editor can show it before issuing. */
export const previewNumber = (kind: DocKind, profile: BusinessProfile): string =>
  docNumber(prefixFor(kind, profile), nextNumberFor(kind, profile));

/**
 * `overdue` is derived, never stored, so it stays correct as the clock moves without
 * a background job rewriting records.
 */
export function displayStatus(doc: Doc, today: string): DisplayStatus {
  return doc.kind === 'invoice' && doc.status === 'issued' && doc.dueDate < today ? 'overdue' : doc.status;
}

export const isEditable = (doc: Doc): boolean => doc.status === 'draft';
export const isFinancial = (doc: Doc): boolean => doc.kind === 'invoice' && (doc.status === 'issued' || doc.status === 'paid');

export const STATUS_LABELS: Record<DisplayStatus, string> = {
  draft: 'Draft',
  issued: 'Issued',
  paid: 'Paid',
  void: 'Void',
  overdue: 'Overdue',
};

export function validateDocInput(i: DocInput): FormErrors {
  const e: FormErrors = {};
  if (!i.customerId) e.customerId = 'Choose a client';
  if (!CURRENCIES.includes(i.currency)) e.currency = 'Unsupported currency';
  if (!isValidDate(i.issueDate)) e.issueDate = 'Use a valid date (YYYY-MM-DD)';
  if (!isValidDate(i.dueDate)) e.dueDate = 'Use a valid date (YYYY-MM-DD)';
  else if (isValidDate(i.issueDate) && i.dueDate < i.issueDate) e.dueDate = 'Due date cannot be before the issue date';
  if (i.lines.length < 1) e.lines = 'Add at least one line item';
  else if (i.lines.length > LIMITS.lines) e.lines = `At most ${LIMITS.lines} line items`;
  i.lines.forEach((l, n) => {
    if (!l.description.trim()) e[`line${n}.description`] = 'Describe this item';
    else if (l.description.length > LIMITS.text) e[`line${n}.description`] = `Keep this under ${LIMITS.text} characters`;
    if (!Number.isInteger(l.quantityMilli) || l.quantityMilli <= 0 || l.quantityMilli > MAX_QTY_MILLI) {
      e[`line${n}.quantity`] = 'Quantity out of range';
    }
    if (!Number.isInteger(l.unitPriceCents) || l.unitPriceCents < 0 || l.unitPriceCents > MAX_PRICE_CENTS) {
      e[`line${n}.unitPrice`] = 'Price out of range';
    }
  });
  if (!Number.isInteger(i.taxBp) || i.taxBp < 0 || i.taxBp > MAX_BP) e.tax = 'Tax must be between 0 and 100%';
  if (!Number.isInteger(i.discountBp) || i.discountBp < 0 || i.discountBp > MAX_BP) e.discount = 'Discount must be between 0 and 100%';
  if (i.notes.length > LIMITS.notes) e.notes = `Notes are limited to ${LIMITS.notes} characters`;
  return e;
}

/**
 * Converts raw form strings into typed input, reporting every field-level error at once.
 *
 * Parse errors and semantic errors are merged rather than short-circuited: a bad
 * quantity should not hide a missing client, otherwise the user fixes one problem,
 * taps save, and discovers the next one.
 */
export function parseDocForm(
  form: DocForm,
): { ok: true; input: DocInput } | { ok: false; error: string; errors: FormErrors } {
  const errors: FormErrors = {};
  const lines: LineItem[] = [];
  form.lines.forEach((l, i) => {
    const q = parseQuantity(l.quantity);
    const p = parseMoney(l.unitPrice);
    if (q === null) errors[`line${i}.quantity`] = 'Quantity: a number above 0 with up to 3 decimals';
    if (p === null) errors[`line${i}.unitPrice`] = 'Price: a number with up to 2 decimals';
    lines.push({
      id: l.id,
      description: l.description.trim(),
      quantityMilli: q ?? 1000,
      unitPriceCents: p ?? 0,
    });
  });
  const tax = parsePercent(form.tax);
  const disc = parsePercent(form.discount);
  if (tax === null) errors.tax = 'Tax must be between 0 and 100 with up to 2 decimals';
  if (disc === null) errors.discount = 'Discount must be between 0 and 100 with up to 2 decimals';

  const input: DocInput = {
    kind: form.kind,
    customerId: form.customerId,
    currency: form.currency,
    issueDate: form.issueDate.trim(),
    dueDate: form.dueDate.trim(),
    lines,
    taxBp: tax ?? 0,
    discountBp: disc ?? 0,
    notes: form.notes.trim(),
    template: form.template,
  };

  // Parse errors win over the generic range messages for the same field.
  const semantic = validateDocInput(input);
  for (const [key, message] of Object.entries(semantic)) {
    if (!errors[key]) errors[key] = message;
  }
  if (Object.keys(errors).length) return { ok: false, error: 'Please fix the highlighted fields.', errors };
  return { ok: true, input };
}

function build(base: Partial<Doc>, input: DocInput, data: AppData, ctx: Ctx, id: string): Result<{ doc: Doc }> {
  const errors = validateDocInput(input);
  const first = Object.values(errors)[0];
  if (first) return fail(first);
  const customer = data.customers.find((c) => c.id === input.customerId);
  if (!customer) return fail('That client no longer exists. Pick another one.');
  const doc: Doc = {
    id,
    kind: input.kind,
    number: base.number ?? '',
    status: 'draft',
    currency: input.currency,
    issueDate: input.issueDate,
    dueDate: input.dueDate,
    customerId: customer.id,
    customer: partyOf(customer),
    business: businessParty(data.profile),
    lines: input.lines.map((l) => ({ ...l })),
    taxBp: input.taxBp,
    discountBp: input.discountBp,
    notes: input.notes,
    template: input.template,
    totals: calcTotals(input.lines, input.taxBp, input.discountBp),
    createdAt: base.createdAt ?? ctx.now,
    updatedAt: ctx.now,
    sourceEstimateId: base.sourceEstimateId,
  };
  return { ok: true, doc };
}

/**
 * Creates or updates a DRAFT under a caller-supplied id.
 *
 * The id is generated once by the editor when it opens, not here, which is what makes
 * saving idempotent: a double tap resolves to the same id and therefore updates the
 * same record instead of inserting a second document.
 *
 * Issued/paid/void documents are immutable; duplicate them into a new draft instead.
 */
export function saveDraft(data: AppData, input: DocInput, docId: string, ctx: Ctx): Result<{ data: AppData; doc: Doc }> {
  if (!docId) return fail('Missing document id');
  const existing = data.documents.find((d) => d.id === docId);
  if (existing && existing.status !== 'draft') {
    return fail('Issued documents cannot be edited. Duplicate it into a new draft instead.');
  }
  if (!existing && data.documents.length >= LIMITS.documents) {
    return fail(`Document limit (${LIMITS.documents}) reached. Delete or export old documents first.`);
  }
  const r = build(existing ?? {}, { ...input, kind: existing?.kind ?? input.kind }, data, ctx, docId);
  if (!r.ok) return r;
  const documents = existing
    ? data.documents.map((d) => (d.id === docId ? r.doc : d))
    : [r.doc, ...data.documents];
  return { ok: true, doc: r.doc, data: { ...data, documents } };
}

/**
 * Allocates the document number and freezes the customer/business/line snapshots.
 *
 * Idempotent on purpose: calling it again on an already issued document returns the
 * same document and the same state, so a double tap can never burn a second number
 * or leave a gap in the sequence.
 */
export function issueDocument(data: AppData, id: string, ctx: Ctx): Result<{ data: AppData; doc: Doc; allocated: boolean }> {
  const doc = data.documents.find((d) => d.id === id);
  if (!doc) return fail('Document not found');
  if (doc.status !== 'draft') return { ok: true, data, doc, allocated: false };

  const errs = validateDocInput(doc);
  const first = Object.values(errs)[0];
  if (first) return fail(first);

  const profile = data.profile;
  const customer = data.customers.find((c) => c.id === doc.customerId);
  const isInvoice = doc.kind === 'invoice';
  const n = nextNumberFor(doc.kind, profile);

  const issued: Doc = {
    ...doc,
    number: docNumber(prefixFor(doc.kind, profile), n),
    status: 'issued',
    issuedAt: ctx.now,
    updatedAt: ctx.now,
    // Re-snapshot at the moment of issue, then never again.
    customer: customer ? partyOf(customer) : doc.customer,
    business: businessParty(profile),
    lines: doc.lines.map((l) => ({ ...l })),
    totals: calcTotals(doc.lines, doc.taxBp, doc.discountBp),
  };

  return {
    ok: true,
    doc: issued,
    allocated: true,
    data: {
      ...data,
      profile: {
        ...profile,
        nextInvoiceNumber: isInvoice ? n + 1 : profile.nextInvoiceNumber,
        nextEstimateNumber: isInvoice ? profile.nextEstimateNumber : n + 1,
      },
      documents: data.documents.map((d) => (d.id === id ? issued : d)),
    },
  };
}

export function markPaid(data: AppData, id: string, ctx: Ctx): Result<{ data: AppData; doc: Doc }> {
  const doc = data.documents.find((d) => d.id === id);
  if (!doc || doc.kind !== 'invoice') return fail('Invoice not found');
  if (doc.status === 'paid') return { ok: true, data, doc };
  if (doc.status !== 'issued') return fail('Only issued invoices can be marked paid');
  const paid: Doc = { ...doc, status: 'paid', paidAt: ctx.now, updatedAt: ctx.now };
  return { ok: true, doc: paid, data: { ...data, documents: data.documents.map((d) => (d.id === id ? paid : d)) } };
}

export function reopenInvoice(data: AppData, id: string, ctx: Ctx): Result<{ data: AppData; doc: Doc }> {
  const doc = data.documents.find((d) => d.id === id);
  if (!doc || doc.kind !== 'invoice') return fail('Invoice not found');
  if (doc.status !== 'paid') return fail('Only paid invoices can be reopened');
  const reopened: Doc = { ...doc, status: 'issued', paidAt: undefined, updatedAt: ctx.now };
  return { ok: true, doc: reopened, data: { ...data, documents: data.documents.map((d) => (d.id === id ? reopened : d)) } };
}

export function voidDocument(data: AppData, id: string, ctx: Ctx): Result<{ data: AppData; doc: Doc }> {
  const doc = data.documents.find((d) => d.id === id);
  if (!doc) return fail('Document not found');
  if (doc.status === 'void') return { ok: true, data, doc };
  if (doc.status !== 'issued') return fail('Only issued documents can be voided. Delete drafts instead.');
  const v: Doc = { ...doc, status: 'void', updatedAt: ctx.now };
  return { ok: true, doc: v, data: { ...data, documents: data.documents.map((d) => (d.id === id ? v : d)) } };
}

export function deleteDraft(data: AppData, id: string): Result<{ data: AppData }> {
  const doc = data.documents.find((d) => d.id === id);
  if (!doc) return fail('Document not found');
  if (doc.status !== 'draft') return fail('Only drafts can be deleted. Void issued documents instead.');
  // Unlink the source estimate so it can be converted again.
  const documents = data.documents
    .filter((d) => d.id !== id)
    .map((d) => (d.convertedInvoiceId === id ? { ...d, convertedInvoiceId: undefined } : d));
  return { ok: true, data: { ...data, documents } };
}

/** The supported way to "edit" an issued document: copy it into a fresh, unnumbered draft. */
export function duplicateAsDraft(data: AppData, id: string, ctx: Ctx): Result<{ data: AppData; doc: Doc }> {
  const src = data.documents.find((d) => d.id === id);
  if (!src) return fail('Document not found');
  if (data.documents.length >= LIMITS.documents) return fail(`Document limit (${LIMITS.documents}) reached`);
  const term = Math.max(0, daysBetween(src.issueDate, src.dueDate));
  const copy: Doc = {
    ...src,
    id: ctx.newId(),
    number: '',
    status: 'draft',
    issueDate: ctx.today,
    dueDate: addDays(ctx.today, term),
    lines: src.lines.map((l) => ({ ...l, id: ctx.newId() })),
    createdAt: ctx.now,
    updatedAt: ctx.now,
    issuedAt: undefined,
    paidAt: undefined,
    convertedInvoiceId: undefined,
    sourceEstimateId: undefined,
  };
  return { ok: true, doc: copy, data: { ...data, documents: [copy, ...data.documents] } };
}

/**
 * Estimate -> invoice draft.
 *
 * Idempotent: a second call returns the invoice created by the first one and reports
 * `created: false`, so a double tap cannot produce two invoices for one accepted quote.
 * Lines, parties and rates are copied from the estimate snapshot, not re-read from
 * live customer/catalog data, so the quoted price is what gets invoiced.
 */
export function convertEstimate(
  data: AppData,
  id: string,
  ctx: Ctx,
): Result<{ data: AppData; doc: Doc; created: boolean }> {
  const est = data.documents.find((d) => d.id === id);
  if (!est || est.kind !== 'estimate') return fail('Estimate not found');
  if (est.status === 'void') return fail('A void estimate cannot be converted');

  const linked = est.convertedInvoiceId ? data.documents.find((d) => d.id === est.convertedInvoiceId) : undefined;
  if (linked) return { ok: true, data, doc: linked, created: false };
  if (data.documents.length >= LIMITS.documents) return fail(`Document limit (${LIMITS.documents}) reached`);

  const invoice: Doc = {
    ...est,
    id: ctx.newId(),
    kind: 'invoice',
    number: '',
    status: 'draft',
    issueDate: ctx.today,
    dueDate: addDays(ctx.today, 14),
    lines: est.lines.map((l) => ({ ...l, id: ctx.newId() })),
    customer: { ...est.customer },
    business: { ...est.business },
    totals: { ...est.totals },
    sourceEstimateId: est.id,
    createdAt: ctx.now,
    updatedAt: ctx.now,
    issuedAt: undefined,
    paidAt: undefined,
    convertedInvoiceId: undefined,
  };
  const updatedEstimate: Doc = { ...est, convertedInvoiceId: invoice.id, updatedAt: ctx.now };

  return {
    ok: true,
    doc: invoice,
    created: true,
    data: {
      ...data,
      documents: [invoice, ...data.documents.map((d) => (d.id === est.id ? updatedEstimate : d))],
    },
  };
}

export function docToForm(doc: Doc): DocForm {
  return {
    kind: doc.kind,
    customerId: doc.customerId,
    currency: doc.currency,
    issueDate: doc.issueDate,
    dueDate: doc.dueDate,
    lines: doc.lines.map((l) => ({
      id: l.id,
      description: l.description,
      quantity: formatQuantity(l.quantityMilli),
      unitPrice: formatMoneyInput(l.unitPriceCents),
    })),
    tax: formatPercent(doc.taxBp),
    discount: formatPercent(doc.discountBp),
    notes: doc.notes,
    template: doc.template,
  };
}

export function emptyDocForm(kind: DocKind, data: AppData, ctx: Ctx): DocForm {
  return {
    kind,
    customerId: '',
    currency: data.profile.currency,
    issueDate: ctx.today,
    dueDate: addDays(ctx.today, kind === 'invoice' ? 14 : 30),
    lines: [{ id: ctx.newId(), description: '', quantity: '1', unitPrice: '0.00' }],
    tax: '',
    discount: '',
    notes: '',
    template: 'classic',
  };
}

export const STATUS_ORDER: DocStatus[] = ['draft', 'issued', 'paid', 'void'];
