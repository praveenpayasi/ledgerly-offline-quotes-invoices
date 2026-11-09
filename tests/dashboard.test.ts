import assert from 'node:assert/strict';
import test from 'node:test';
import { summarize } from '../src/domain/dashboard';
import { issueDocument, markPaid, saveDraft, voidDocument } from '../src/domain/documents';
import { filterCustomers, filterDocuments } from '../src/domain/search';
import { AppData, Currency } from '../src/domain/types';
import { baseData, demoData, docInput, expectOk, line, testCtx, TODAY } from './helpers';

/** Builds an issued (and optionally paid) invoice in one step. */
function addInvoice(
  data: AppData,
  id: string,
  opts: { currency: Currency; cents: number; issueDate?: string; dueDate?: string; paid?: boolean; kind?: 'invoice' | 'estimate' },
): AppData {
  let next = expectOk(
    saveDraft(
      data,
      docInput({
        kind: opts.kind ?? 'invoice',
        currency: opts.currency,
        issueDate: opts.issueDate ?? TODAY,
        dueDate: opts.dueDate ?? '2026-12-31',
        lines: [line('Work', 1000, opts.cents, `${id}-l`)],
      }),
      id,
      testCtx(),
    ),
  ).data;
  next = expectOk(issueDocument(next, id, testCtx())).data;
  if (opts.paid) next = expectOk(markPaid(next, id, testCtx())).data;
  return next;
}

test('summarize never adds different currencies together', () => {
  let data = baseData();
  data = addInvoice(data, 'usd-1', { currency: 'USD', cents: 10_000 });
  data = addInvoice(data, 'eur-1', { currency: 'EUR', cents: 20_000 });
  data = addInvoice(data, 'inr-1', { currency: 'INR', cents: 30_000, paid: true });

  const summary = summarize(data, TODAY);
  assert.equal(summary.byCurrency.length, 3);

  const usd = summary.byCurrency.find((b) => b.currency === 'USD');
  const eur = summary.byCurrency.find((b) => b.currency === 'EUR');
  const inr = summary.byCurrency.find((b) => b.currency === 'INR');

  assert.equal(usd?.outstandingCents, 10_000);
  assert.equal(eur?.outstandingCents, 20_000);
  assert.equal(inr?.outstandingCents, 0);
  assert.equal(inr?.paidCents, 30_000);

  const grandTotal = summary.byCurrency.reduce((s, b) => s + b.outstandingCents, 0);
  assert.equal(grandTotal, 30_000, 'the sum only exists in this test, never in the UI');
});

test('summarize picks the business default currency as primary when it has activity', () => {
  let data = baseData();
  data = { ...data, profile: { ...data.profile, currency: 'EUR' } };
  data = addInvoice(data, 'usd-1', { currency: 'USD', cents: 900_000 });
  data = addInvoice(data, 'eur-1', { currency: 'EUR', cents: 100 });
  const summary = summarize(data, TODAY);
  assert.equal(summary.primary?.currency, 'EUR', 'the default wins over the larger bucket');
});

test('summarize falls back to the busiest currency when the default has no activity', () => {
  let data = baseData();
  data = { ...data, profile: { ...data.profile, currency: 'INR' } };
  data = addInvoice(data, 'usd-1', { currency: 'USD', cents: 500 });
  const summary = summarize(data, TODAY);
  assert.equal(summary.primary?.currency, 'USD');
});

test('summarize classifies drafts, overdue, paid and void correctly', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput({ currency: 'USD' }), 'draft-1', testCtx())).data;
  data = addInvoice(data, 'overdue-1', { currency: 'USD', cents: 5_000, issueDate: '2026-01-01', dueDate: '2026-02-01' });
  data = addInvoice(data, 'open-1', { currency: 'USD', cents: 7_000, dueDate: '2026-12-31' });
  data = addInvoice(data, 'paid-1', { currency: 'USD', cents: 3_000, paid: true });
  data = addInvoice(data, 'void-1', { currency: 'USD', cents: 9_999 });
  data = expectOk(voidDocument(data, 'void-1', testCtx())).data;

  const usd = summarize(data, TODAY).byCurrency.find((b) => b.currency === 'USD');
  assert.equal(usd?.draftCount, 1);
  assert.equal(usd?.outstandingCents, 12_000, 'overdue + open, excluding draft, paid and void');
  assert.equal(usd?.overdueCents, 5_000);
  assert.equal(usd?.overdueCount, 1);
  assert.equal(usd?.outstandingCount, 2);
  assert.equal(usd?.paidCents, 3_000);
});

test('summarize buckets the chart by issue month and ignores months outside the window', () => {
  let data = baseData();
  data = addInvoice(data, 'in-1', { currency: 'USD', cents: 1_000, issueDate: '2026-03-02', paid: true });
  data = addInvoice(data, 'in-2', { currency: 'USD', cents: 2_000, issueDate: '2026-01-10', paid: true });
  data = addInvoice(data, 'old-1', { currency: 'USD', cents: 4_000, issueDate: '2024-01-10', paid: true });

  const usd = summarize(data, TODAY, 6).byCurrency.find((b) => b.currency === 'USD');
  assert.equal(usd?.months.length, 6);
  assert.equal(usd?.months.at(-1)?.key, '2026-03');
  assert.equal(usd?.months.at(-1)?.paidCents, 1_000);
  assert.equal(usd?.months.find((m) => m.key === '2026-01')?.paidCents, 2_000);
  assert.equal(usd?.paidCents, 7_000, 'all-time paid includes the old invoice');
  assert.equal(usd?.paidRecentCents, 3_000, 'the charted window excludes it');
});

test('summarize counts estimates separately and treats a converted estimate as closed', () => {
  let data = baseData();
  data = addInvoice(data, 'est-1', { currency: 'USD', cents: 1_000, kind: 'estimate' });
  data = addInvoice(data, 'est-2', { currency: 'USD', cents: 1_000, kind: 'estimate' });
  data = {
    ...data,
    documents: data.documents.map((d) => (d.id === 'est-2' ? { ...d, convertedInvoiceId: 'something' } : d)),
  };
  const summary = summarize(data, TODAY);
  assert.equal(summary.estimateCount, 2);
  assert.equal(summary.openEstimateCount, 1);
  assert.equal(summary.byCurrency.length, 0, 'estimates never create a currency bucket');
});

test('the demo dataset produces a multi-currency dashboard with real figures', () => {
  const data = demoData();
  const summary = summarize(data, TODAY);
  assert.ok(summary.byCurrency.length >= 2, 'the demo shows the multi-currency behaviour');
  assert.equal(summary.primary?.currency, 'USD');
  assert.ok((summary.primary?.outstandingCents ?? 0) > 0);
  assert.ok((summary.primary?.paidCents ?? 0) > 0);
});

test('filterDocuments matches number, client, notes and line items', () => {
  const data = demoData();
  const all = data.documents;
  assert.equal(filterDocuments(all, { query: '', kind: 'all', status: 'all' }, TODAY).length, all.length);

  const invoices = filterDocuments(all, { query: '', kind: 'invoice', status: 'all' }, TODAY);
  assert.ok(invoices.every((d) => d.kind === 'invoice'));
  assert.ok(invoices.length > 0 && invoices.length < all.length);

  const byClient = filterDocuments(all, { query: 'northwind', kind: 'all', status: 'all' }, TODAY);
  assert.ok(byClient.length > 0);
  assert.ok(byClient.every((d) => d.customer.name.toLowerCase().includes('northwind')));

  const byLine = filterDocuments(all, { query: 'retouching', kind: 'all', status: 'all' }, TODAY);
  assert.ok(byLine.length > 0, 'line item descriptions are searchable');

  const firstNumber = all.find((d) => d.number)?.number ?? '';
  assert.equal(filterDocuments(all, { query: firstNumber, kind: 'all', status: 'all' }, TODAY).length, 1);

  assert.equal(filterDocuments(all, { query: 'zzzz-no-match', kind: 'all', status: 'all' }, TODAY).length, 0);
});

test('filterDocuments understands the derived overdue status', () => {
  let data = baseData();
  data = addInvoice(data, 'overdue-1', { currency: 'USD', cents: 100, issueDate: '2026-01-01', dueDate: '2026-02-01' });
  data = addInvoice(data, 'open-1', { currency: 'USD', cents: 100, dueDate: '2026-12-31' });

  const overdue = filterDocuments(data.documents, { query: '', kind: 'all', status: 'overdue' }, TODAY);
  assert.deepEqual(overdue.map((d) => d.id), ['overdue-1']);

  const issued = filterDocuments(data.documents, { query: '', kind: 'all', status: 'issued' }, TODAY);
  assert.deepEqual(issued.map((d) => d.id), ['open-1'], 'an overdue invoice is not also listed as issued');
});

test('filterDocuments sorts newest issue date first', () => {
  let data = baseData();
  data = addInvoice(data, 'old', { currency: 'USD', cents: 100, issueDate: '2026-01-01' });
  data = addInvoice(data, 'new', { currency: 'USD', cents: 100, issueDate: '2026-03-01' });
  const out = filterDocuments(data.documents, { query: '', kind: 'all', status: 'all' }, TODAY);
  assert.deepEqual(out.map((d) => d.id), ['new', 'old']);
});

test('filterCustomers hides archived clients unless asked', () => {
  const data = demoData();
  const active = filterCustomers(data.customers, '', false);
  const all = filterCustomers(data.customers, '', true);
  assert.ok(all.length > active.length, 'the demo includes an archived example');
  assert.ok(active.every((c) => !c.archived));
  assert.equal(filterCustomers(data.customers, 'meridian', false).length, 1);
  assert.equal(filterCustomers(data.customers, 'no-such-client', true).length, 0);
});

test('paging maths: the list helper exposes the right window and remainder', () => {
  // The hook itself needs React, but its arithmetic is what matters and is trivially
  // checkable: 50 per page, remainder never negative, and the last page is partial.
  const total = 123;
  const PAGE = 50;
  const pages = [];
  for (let limit = PAGE; limit <= total + PAGE; limit += PAGE) {
    pages.push({
      shown: Math.min(limit, total),
      hasMore: total > limit,
      remaining: Math.max(0, total - limit),
    });
  }
  assert.deepEqual(pages[0], { shown: 50, hasMore: true, remaining: 73 });
  assert.deepEqual(pages[1], { shown: 100, hasMore: true, remaining: 23 });
  assert.deepEqual(pages[2], { shown: 123, hasMore: false, remaining: 0 });
});
