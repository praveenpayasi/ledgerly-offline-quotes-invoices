import assert from 'node:assert/strict';
import test from 'node:test';
import {
  convertEstimate,
  deleteDraft,
  displayStatus,
  docNumber,
  docToForm,
  duplicateAsDraft,
  issueDocument,
  markPaid,
  parseDocForm,
  previewNumber,
  reopenInvoice,
  saveDraft,
  validateDocInput,
  voidDocument,
} from '../src/domain/documents';
import { addDays } from '../src/domain/dates';
import { baseData, docInput, expectErr, expectOk, findDoc, line, testCtx, TODAY } from './helpers';

test('saveDraft creates a draft with computed totals and no number', () => {
  const data = baseData();
  const r = expectOk(saveDraft(data, docInput({ taxBp: 1000 }), 'doc-1', testCtx()));
  assert.equal(r.doc.id, 'doc-1');
  assert.equal(r.doc.status, 'draft');
  assert.equal(r.doc.number, '');
  assert.equal(r.doc.totals.subtotalCents, 20_000);
  assert.equal(r.doc.totals.taxCents, 2_000);
  assert.equal(r.doc.totals.totalCents, 22_000);
  assert.equal(r.data.documents.length, 1);
});

test('saveDraft is idempotent under the same id, which is what blocks a double-tap duplicate', () => {
  const data = baseData();
  const first = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx()));
  const second = expectOk(saveDraft(first.data, docInput(), 'doc-1', testCtx()));
  assert.equal(second.data.documents.length, 1, 'a second save with the same id must update, not insert');
  assert.equal(second.doc.id, 'doc-1');
});

test('saveDraft preserves createdAt but moves updatedAt', () => {
  const data = baseData();
  const first = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx(TODAY)));
  const later = testCtx('2026-03-20');
  const second = expectOk(saveDraft(first.data, docInput({ notes: 'changed' }), 'doc-1', later));
  assert.equal(second.doc.createdAt, first.doc.createdAt);
  assert.equal(second.doc.updatedAt, later.now);
  assert.notEqual(second.doc.updatedAt, second.doc.createdAt);
});

test('saveDraft rejects an unknown client and an empty line list', () => {
  const data = baseData();
  assert.match(expectErr(saveDraft(data, docInput({ customerId: 'nope' }), 'doc-1', testCtx())), /no longer exists/);
  assert.match(expectErr(saveDraft(data, docInput({ lines: [] }), 'doc-1', testCtx())), /at least one line/i);
});

test('validateDocInput catches dates, bounds and blank descriptions', () => {
  assert.ok(validateDocInput(docInput({ issueDate: '2026-02-30' })).issueDate);
  assert.ok(validateDocInput(docInput({ dueDate: '2026-03-01' })).dueDate, 'due before issue');
  assert.ok(validateDocInput(docInput({ taxBp: 10_001 })).tax);
  assert.ok(validateDocInput(docInput({ discountBp: -1 })).discount);
  assert.ok(validateDocInput(docInput({ lines: [line('', 1000, 100, 'l')] }))['line0.description']);
  assert.ok(validateDocInput(docInput({ lines: [line('x', 0, 100, 'l')] }))['line0.quantity']);
  assert.deepEqual(validateDocInput(docInput()), {});
});

test('parseDocForm reports parse errors and semantic errors together', () => {
  const result = parseDocForm({
    kind: 'invoice',
    customerId: '', // semantic error
    currency: 'USD',
    issueDate: TODAY,
    dueDate: addDays(TODAY, 7),
    lines: [{ id: 'l1', description: 'Work', quantity: 'abc', unitPrice: '10.00' }], // parse error
    tax: '',
    discount: '',
    notes: '',
    template: 'classic',
  });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.ok(result.errors['line0.quantity'], 'parse error is reported');
  assert.ok(result.errors.customerId, 'semantic error is reported in the same pass');
});

test('parseDocForm keeps the specific parse message instead of the generic range message', () => {
  const result = parseDocForm({
    kind: 'invoice',
    customerId: 'cus-1',
    currency: 'USD',
    issueDate: TODAY,
    dueDate: addDays(TODAY, 7),
    lines: [{ id: 'l1', description: 'Work', quantity: '1.0005', unitPrice: '1.00' }],
    tax: '',
    discount: '',
    notes: '',
    template: 'classic',
  });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.errors['line0.quantity'] ?? '', /3 decimals/);
});

test('issueDocument allocates the number, freezes snapshots and advances the sequence', () => {
  const data = baseData();
  const draft = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx()));
  const issued = expectOk(issueDocument(draft.data, 'doc-1', testCtx()));
  assert.equal(issued.allocated, true);
  assert.equal(issued.doc.number, 'INV-0001');
  assert.equal(issued.doc.status, 'issued');
  assert.equal(issued.doc.customer.name, 'Acme Co');
  assert.equal(issued.data.profile.nextInvoiceNumber, 2);
  assert.equal(issued.data.profile.nextEstimateNumber, 1, 'estimate sequence is independent');
});

test('issueDocument is idempotent: a second call burns no number', () => {
  const data = baseData();
  const draft = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx()));
  const once = expectOk(issueDocument(draft.data, 'doc-1', testCtx()));
  const twice = expectOk(issueDocument(once.data, 'doc-1', testCtx()));
  assert.equal(twice.allocated, false);
  assert.equal(twice.doc.number, 'INV-0001');
  assert.equal(twice.data.profile.nextInvoiceNumber, 2, 'the sequence must not advance again');
});

test('invoice and estimate numbering run on separate sequences and prefixes', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'inv-1', testCtx())).data;
  data = expectOk(saveDraft(data, docInput({ kind: 'estimate' }), 'est-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'inv-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'est-1', testCtx())).data;
  assert.equal(findDoc(data, 'inv-1').number, 'INV-0001');
  assert.equal(findDoc(data, 'est-1').number, 'EST-0001');
  assert.equal(data.profile.nextInvoiceNumber, 2);
  assert.equal(data.profile.nextEstimateNumber, 2);
});

test('numbers are zero padded and the preview matches what issuing produces', () => {
  assert.equal(docNumber('INV', 7), 'INV-0007');
  assert.equal(docNumber('INV', 12_345), 'INV-12345');
  const data = baseData();
  const preview = previewNumber('invoice', data.profile);
  const draft = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx()));
  const issued = expectOk(issueDocument(draft.data, 'doc-1', testCtx()));
  assert.equal(issued.doc.number, preview);
});

test('an issued document is immutable: saveDraft refuses and the snapshot survives profile and client edits', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;
  const frozenTotal = findDoc(data, 'doc-1').totals.totalCents;

  assert.match(expectErr(saveDraft(data, docInput({ lines: [line('Hacked', 1000, 1, 'x')] }), 'doc-1', testCtx())), /cannot be edited/);

  // Rename the client and rebrand the business; the issued document must not move.
  data = {
    ...data,
    profile: { ...data.profile, name: 'Renamed Studio' },
    customers: data.customers.map((c) => ({ ...c, name: 'Renamed Client', address: 'Somewhere else' })),
  };
  const doc = findDoc(data, 'doc-1');
  assert.equal(doc.customer.name, 'Acme Co');
  assert.equal(doc.business.name, 'Test Studio');
  assert.equal(doc.totals.totalCents, frozenTotal);
});

test('status transitions: paid, reopen, void and their guards', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;

  assert.match(expectErr(markPaid(data, 'doc-1', testCtx())), /Only issued/);
  assert.match(expectErr(voidDocument(data, 'doc-1', testCtx())), /Only issued/);

  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;
  data = expectOk(markPaid(data, 'doc-1', testCtx())).data;
  assert.equal(findDoc(data, 'doc-1').status, 'paid');
  assert.ok(findDoc(data, 'doc-1').paidAt);

  // markPaid is idempotent.
  data = expectOk(markPaid(data, 'doc-1', testCtx())).data;
  assert.equal(findDoc(data, 'doc-1').status, 'paid');

  assert.match(expectErr(voidDocument(data, 'doc-1', testCtx())), /Only issued/);

  data = expectOk(reopenInvoice(data, 'doc-1', testCtx())).data;
  assert.equal(findDoc(data, 'doc-1').status, 'issued');
  assert.equal(findDoc(data, 'doc-1').paidAt, undefined);

  data = expectOk(voidDocument(data, 'doc-1', testCtx())).data;
  assert.equal(findDoc(data, 'doc-1').status, 'void');
  data = expectOk(voidDocument(data, 'doc-1', testCtx())).data; // idempotent
  assert.equal(findDoc(data, 'doc-1').status, 'void');
});

test('deleteDraft only removes drafts and unlinks a converted estimate', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput({ kind: 'estimate' }), 'est-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'est-1', testCtx())).data;
  const converted = expectOk(convertEstimate(data, 'est-1', testCtx()));
  data = converted.data;
  assert.equal(findDoc(data, 'est-1').convertedInvoiceId, converted.doc.id);

  assert.match(expectErr(deleteDraft(data, 'est-1')), /Only drafts/);

  data = expectOk(deleteDraft(data, converted.doc.id)).data;
  assert.equal(findDoc(data, 'est-1').convertedInvoiceId, undefined, 'the estimate can be converted again');
  const again = expectOk(convertEstimate(data, 'est-1', testCtx('2026-03-16')));
  assert.equal(again.created, true);
});

test('displayStatus derives overdue only for issued, unpaid invoices', () => {
  const data = baseData();
  // Issued on 1 Jan, due 1 Feb, "today" is 15 March -> overdue.
  const overdueInput = docInput({ issueDate: '2026-01-01', dueDate: '2026-02-01' });
  const draft = expectOk(saveDraft(data, overdueInput, 'doc-1', testCtx()));
  assert.equal(displayStatus(draft.doc, TODAY), 'draft', 'a draft is never overdue');

  const issued = expectOk(issueDocument(draft.data, 'doc-1', testCtx()));
  assert.equal(displayStatus(issued.doc, TODAY), 'overdue');
  assert.equal(displayStatus(issued.doc, '2026-01-15'), 'issued', 'not overdue before the due date');
  assert.equal(displayStatus(issued.doc, '2026-02-01'), 'issued', 'the due date itself is not yet overdue');

  const paid = expectOk(markPaid(issued.data, 'doc-1', testCtx()));
  assert.equal(displayStatus(paid.doc, TODAY), 'paid', 'a paid invoice is never overdue');

  const voided = expectOk(voidDocument(issued.data, 'doc-1', testCtx()));
  assert.equal(displayStatus(voided.doc, TODAY), 'void', 'a void invoice is never overdue');

  const estData = expectOk(saveDraft(baseData(), docInput({ kind: 'estimate', issueDate: '2026-01-01', dueDate: '2026-02-01' }), 'est-1', testCtx()));
  const estIssued = expectOk(issueDocument(estData.data, 'est-1', testCtx()));
  assert.equal(displayStatus(estIssued.doc, TODAY), 'issued', 'estimates never go overdue');
});

test('duplicateAsDraft produces a fresh unnumbered draft and keeps the payment term', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput({ dueDate: addDays(TODAY, 30) }), 'doc-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;

  const copy = expectOk(duplicateAsDraft(data, 'doc-1', testCtx('2026-06-01', 'copy-')));
  assert.notEqual(copy.doc.id, 'doc-1');
  assert.equal(copy.doc.status, 'draft');
  assert.equal(copy.doc.number, '');
  assert.equal(copy.doc.issueDate, '2026-06-01');
  assert.equal(copy.doc.dueDate, addDays('2026-06-01', 30), 'the 30 day term is preserved');
  assert.equal(copy.doc.issuedAt, undefined);
  assert.equal(copy.doc.totals.totalCents, findDoc(data, 'doc-1').totals.totalCents);
  assert.notEqual(copy.doc.lines[0]?.id, findDoc(data, 'doc-1').lines[0]?.id, 'line ids are regenerated');
  assert.equal(copy.data.profile.nextInvoiceNumber, 2, 'duplicating does not touch the sequence');
});

test('convertEstimate copies the quoted snapshot and is idempotent', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput({ kind: 'estimate', taxBp: 1000, discountBp: 500 }), 'est-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'est-1', testCtx())).data;
  const quoted = findDoc(data, 'est-1');

  const first = expectOk(convertEstimate(data, 'est-1', testCtx('2026-04-01', 'inv-')));
  assert.equal(first.created, true);
  assert.equal(first.doc.kind, 'invoice');
  assert.equal(first.doc.status, 'draft');
  assert.equal(first.doc.number, '');
  assert.equal(first.doc.sourceEstimateId, 'est-1');
  assert.equal(first.doc.totals.totalCents, quoted.totals.totalCents, 'the quoted price is what gets invoiced');
  assert.equal(first.doc.taxBp, quoted.taxBp);
  assert.equal(first.doc.discountBp, quoted.discountBp);
  assert.equal(first.doc.issueDate, '2026-04-01');
  assert.equal(first.doc.dueDate, addDays('2026-04-01', 14));

  const second = expectOk(convertEstimate(first.data, 'est-1', testCtx('2026-04-02', 'inv2-')));
  assert.equal(second.created, false);
  assert.equal(second.doc.id, first.doc.id);
  assert.equal(second.data.documents.length, first.data.documents.length, 'no second invoice is created');
});

test('convertEstimate uses the frozen estimate snapshot, not live client data', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput({ kind: 'estimate' }), 'est-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'est-1', testCtx())).data;
  data = { ...data, customers: data.customers.map((c) => ({ ...c, name: 'Changed Later' })) };

  const converted = expectOk(convertEstimate(data, 'est-1', testCtx()));
  assert.equal(converted.doc.customer.name, 'Acme Co');
});

test('convertEstimate refuses void estimates and non-estimates', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput({ kind: 'estimate' }), 'est-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'est-1', testCtx())).data;
  data = expectOk(voidDocument(data, 'est-1', testCtx())).data;
  assert.match(expectErr(convertEstimate(data, 'est-1', testCtx())), /void estimate/i);

  let invData = baseData();
  invData = expectOk(saveDraft(invData, docInput(), 'doc-1', testCtx())).data;
  assert.match(expectErr(convertEstimate(invData, 'doc-1', testCtx())), /Estimate not found/);
});

test('docToForm round-trips through parseDocForm without drift', () => {
  const data = baseData();
  const input = docInput({ taxBp: 1850, discountBp: 750, lines: [line('Design', 1500, 12_345, 'l1')] });
  const saved = expectOk(saveDraft(data, input, 'doc-1', testCtx()));
  const form = docToForm(saved.doc);
  const reparsed = parseDocForm(form);
  assert.equal(reparsed.ok, true);
  if (!reparsed.ok) return;
  assert.equal(reparsed.input.taxBp, 1850);
  assert.equal(reparsed.input.discountBp, 750);
  assert.equal(reparsed.input.lines[0]?.quantityMilli, 1500);
  assert.equal(reparsed.input.lines[0]?.unitPriceCents, 12_345);
});
