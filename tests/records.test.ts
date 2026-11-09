import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDemoData } from '../src/data/demo';
import {
  deleteCatalogItem,
  saveCatalogItem,
  sortedCatalog,
  validateCatalog,
} from '../src/domain/catalog';
import {
  activeCustomers,
  deleteCustomer,
  documentCountForCustomer,
  saveCustomer,
  setCustomerArchived,
  validateCustomer,
} from '../src/domain/customers';
import { issueDocument, saveDraft } from '../src/domain/documents';
import { profileToForm, saveProfile, setTheme, validateProfile } from '../src/domain/profile';
import { addDays, daysBetween, formatDate, isValidDate, isValidEmail, recentMonths, toISODate } from '../src/domain/dates';
import { Party } from '../src/domain/types';
import { baseData, docInput, expectErr, expectOk, findDoc, testCtx, TODAY } from './helpers';

test('date validation rejects impossible and out-of-range dates', () => {
  assert.ok(isValidDate('2026-03-15'));
  assert.ok(isValidDate('2024-02-29'), 'leap day');
  assert.ok(!isValidDate('2025-02-29'), 'not a leap year');
  assert.ok(!isValidDate('2026-13-01'));
  assert.ok(!isValidDate('2026-00-10'));
  assert.ok(!isValidDate('2026-04-31'));
  assert.ok(!isValidDate('1999-01-01'), 'below the supported range');
  assert.ok(!isValidDate('2101-01-01'), 'above the supported range');
  assert.ok(!isValidDate('15-03-2026'));
  assert.ok(!isValidDate(''));
});

test('date arithmetic is calendar correct across months and leap years', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(addDays('2025-02-28', 1), '2025-03-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-15', -14), '2026-03-01');
  assert.equal(daysBetween('2026-03-01', '2026-03-15'), 14);
  assert.equal(daysBetween('2026-03-15', '2026-03-01'), -14);
  assert.equal(daysBetween('2026-03-15', '2026-03-15'), 0);
});

test('toISODate follows the local calendar, and recentMonths walks backwards', () => {
  assert.equal(toISODate(new Date(2026, 2, 15)), '2026-03-15');
  assert.equal(toISODate(new Date(2026, 0, 1)), '2026-01-01');
  assert.deepEqual(recentMonths('2026-03-15', 3), ['2026-01', '2026-02', '2026-03']);
  assert.deepEqual(recentMonths('2026-01-15', 3), ['2025-11', '2025-12', '2026-01']);
  assert.equal(formatDate('2026-03-15'), 'Mar 15, 2026');
  assert.equal(formatDate('not-a-date'), 'not-a-date');
});

test('email validation is permissive but catches obvious typos', () => {
  assert.ok(isValidEmail('a@b.co'));
  assert.ok(isValidEmail('first.last+tag@sub.example.com'));
  assert.ok(!isValidEmail('a@b.c'), 'single-character TLD');
  assert.ok(!isValidEmail('no-at-sign.com'));
  assert.ok(!isValidEmail('two@@at.com'));
  assert.ok(!isValidEmail('spaces @b.com'));
  assert.ok(!isValidEmail(''));
  assert.ok(!isValidEmail(`${'a'.repeat(250)}@b.com`), 'too long');
});

test('customer validation requires a name and only checks a non-blank email', () => {
  assert.ok(validateCustomer({ name: '', email: '', phone: '', address: '', notes: '' }).name);
  assert.ok(validateCustomer({ name: '   ', email: '', phone: '', address: '', notes: '' }).name);
  assert.deepEqual(validateCustomer({ name: 'Acme', email: '', phone: '', address: '', notes: '' }), {});
  assert.ok(validateCustomer({ name: 'Acme', email: 'bad', phone: '', address: '', notes: '' }).email);
  assert.deepEqual(validateCustomer({ name: 'Acme', email: 'a@b.co', phone: '', address: '', notes: '' }), {});
  assert.ok(validateCustomer({ name: 'x'.repeat(201), email: '', phone: '', address: '', notes: '' }).name);
});

test('saveCustomer upserts by id and trims input', () => {
  const data = baseData();
  const first = expectOk(
    saveCustomer(data, { name: '  New Client  ', email: ' a@b.co ', phone: '', address: '', notes: '' }, 'cus-2', testCtx()),
  );
  assert.equal(first.customer.name, 'New Client');
  assert.equal(first.customer.email, 'a@b.co');
  assert.equal(first.data.customers.length, 2);

  const second = expectOk(
    saveCustomer(first.data, { name: 'Renamed', email: '', phone: '', address: '', notes: '' }, 'cus-2', testCtx()),
  );
  assert.equal(second.data.customers.length, 2, 'the same id updates rather than duplicating');
  assert.equal(second.customer.name, 'Renamed');
  assert.equal(second.customer.createdAt, first.customer.createdAt, 'createdAt is preserved');
});

test('archiving hides a client from pickers without touching their documents', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;
  const before = findDoc(data, 'doc-1').customer.name;

  data = expectOk(setCustomerArchived(data, 'cus-1', true)).data;
  assert.equal(activeCustomers(data).length, 0, 'archived clients leave the picker');
  assert.equal(data.customers.length, 1, 'the record itself is kept');
  assert.equal(findDoc(data, 'doc-1').customer.name, before, 'the document snapshot is unaffected');

  data = expectOk(setCustomerArchived(data, 'cus-1', false)).data;
  assert.equal(activeCustomers(data).length, 1);
  assert.match(expectErr(setCustomerArchived(data, 'nope', true)), /not found/);
});

test('a client in use cannot be deleted, an unused one can', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  assert.equal(documentCountForCustomer(data, 'cus-1'), 1);
  assert.match(expectErr(deleteCustomer(data, 'cus-1')), /Archive it instead/);

  data = expectOk(saveCustomer(data, { name: 'Unused', email: '', phone: '', address: '', notes: '' }, 'cus-2', testCtx())).data;
  data = expectOk(deleteCustomer(data, 'cus-2')).data;
  assert.equal(data.customers.length, 1);
  assert.match(expectErr(deleteCustomer(data, 'cus-2')), /not found/);
});

test('activeCustomers is sorted by name', () => {
  let data = baseData();
  data = expectOk(saveCustomer(data, { name: 'Zebra', email: '', phone: '', address: '', notes: '' }, 'z', testCtx())).data;
  data = expectOk(saveCustomer(data, { name: 'Alpha', email: '', phone: '', address: '', notes: '' }, 'a', testCtx())).data;
  assert.deepEqual(activeCustomers(data).map((c) => c.name), ['Acme Co', 'Alpha', 'Zebra']);
});

test('catalog validation and upsert', () => {
  assert.ok(validateCatalog({ name: '', description: '', unitPrice: '1.00' }).name);
  assert.ok(validateCatalog({ name: 'Item', description: '', unitPrice: '1.005' }).unitPrice);
  assert.ok(validateCatalog({ name: 'Item', description: '', unitPrice: 'free' }).unitPrice);
  assert.deepEqual(validateCatalog({ name: 'Item', description: '', unitPrice: '0' }), {}, 'a zero price is allowed');

  const data = baseData();
  const added = expectOk(saveCatalogItem(data, { name: 'Hour', description: 'Consulting', unitPrice: '145.50' }, 'cat-1'));
  assert.equal(added.item.unitPriceCents, 14_550);
  const updated = expectOk(saveCatalogItem(added.data, { name: 'Hour', description: '', unitPrice: '150.00' }, 'cat-1'));
  assert.equal(updated.data.catalog.length, 1, 'the same id updates');
  assert.equal(updated.item.unitPriceCents, 15_000);
});

test('deleting a catalog item never changes a document that already used it', () => {
  let data = baseData();
  data = expectOk(saveCatalogItem(data, { name: 'Hour', description: '', unitPrice: '100.00' }, 'cat-1')).data;
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  const totalBefore = findDoc(data, 'doc-1').totals.totalCents;

  data = expectOk(deleteCatalogItem(data, 'cat-1')).data;
  assert.equal(data.catalog.length, 0);
  assert.equal(findDoc(data, 'doc-1').totals.totalCents, totalBefore);
  assert.match(expectErr(deleteCatalogItem(data, 'cat-1')), /not found/);
});

test('sortedCatalog is alphabetical', () => {
  let data = baseData();
  data = expectOk(saveCatalogItem(data, { name: 'Zeta', description: '', unitPrice: '1.00' }, 'c2')).data;
  data = expectOk(saveCatalogItem(data, { name: 'Alpha', description: '', unitPrice: '1.00' }, 'c1')).data;
  assert.deepEqual(sortedCatalog(data).map((c) => c.name), ['Alpha', 'Zeta']);
});

test('profile validation covers names, prefixes, sequences and optional email', () => {
  const valid = profileToForm(baseData().profile);
  assert.deepEqual(validateProfile(valid), {});
  assert.ok(validateProfile({ ...valid, name: '' }).name);
  assert.ok(validateProfile({ ...valid, email: 'nope' }).email);
  assert.deepEqual(validateProfile({ ...valid, email: '' }).email, undefined, 'a blank email is fine');
  assert.ok(validateProfile({ ...valid, invoicePrefix: '' }).invoicePrefix);
  assert.ok(validateProfile({ ...valid, invoicePrefix: 'HAS SPACE' }).invoicePrefix);
  assert.ok(validateProfile({ ...valid, invoicePrefix: 'TOOLONGPREFIX' }).invoicePrefix);
  assert.ok(validateProfile({ ...valid, estimatePrefix: '-LEAD' }).estimatePrefix);
  assert.ok(validateProfile({ ...valid, nextInvoiceNumber: '0' }).nextInvoiceNumber);
  assert.ok(validateProfile({ ...valid, nextInvoiceNumber: '1.5' }).nextInvoiceNumber);
  assert.ok(validateProfile({ ...valid, nextInvoiceNumber: '-3' }).nextInvoiceNumber);
  assert.ok(validateProfile({ ...valid, nextEstimateNumber: 'abc' }).nextEstimateNumber);
});

test('saveProfile normalises prefixes and only affects future documents', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;
  const issuedBusiness = { ...findDoc(data, 'doc-1').business };

  const form = { ...profileToForm(data.profile), name: 'Rebranded', invoicePrefix: 'bill', nextInvoiceNumber: '50' };
  data = expectOk(saveProfile(data, form)).data;

  assert.equal(data.profile.invoicePrefix, 'BILL', 'prefixes are upper-cased');
  assert.equal(data.profile.nextInvoiceNumber, 50);
  assert.deepEqual(findDoc(data, 'doc-1').business, issuedBusiness, 'the issued snapshot is untouched');

  data = expectOk(saveDraft(data, docInput(), 'doc-2', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-2', testCtx())).data;
  assert.equal(findDoc(data, 'doc-2').number, 'BILL-0050');
  assert.equal(findDoc(data, 'doc-2').business.name, 'Rebranded');
});

test('setTheme only touches the theme', () => {
  const data = baseData();
  const next = setTheme(data, 'dark');
  assert.equal(next.theme, 'dark');
  assert.deepEqual(next.customers, data.customers);
  assert.deepEqual(next.profile, data.profile);
});

test('REGRESSION: a document snapshot holds only name, email and address', () => {
  // The demo builder once spread whole customer and profile records into the
  // snapshot, leaking private notes, archive flags, ids and the numbering counters
  // into every document and therefore into every exported backup.
  const expected: (keyof Party)[] = ['name', 'email', 'address'];
  const data = buildDemoData(TODAY);
  assert.ok(data.documents.length > 0);
  for (const doc of data.documents) {
    assert.deepEqual(Object.keys(doc.customer).sort(), [...expected].sort(), `${doc.id} customer snapshot`);
    assert.deepEqual(Object.keys(doc.business).sort(), [...expected].sort(), `${doc.id} business snapshot`);
  }

  // The same must hold for a document created through the normal flow.
  let live = baseData();
  live = expectOk(saveDraft(live, docInput(), 'doc-1', testCtx())).data;
  live = expectOk(issueDocument(live, 'doc-1', testCtx())).data;
  const doc = findDoc(live, 'doc-1');
  assert.deepEqual(Object.keys(doc.customer).sort(), [...expected].sort());
  assert.deepEqual(Object.keys(doc.business).sort(), [...expected].sort());
});

test('the demo book is internally consistent', () => {
  const data = buildDemoData(TODAY);
  const ids = new Set(data.customers.map((c) => c.id));
  for (const doc of data.documents) {
    assert.ok(ids.has(doc.customerId), `${doc.id} points at a real client`);
    assert.ok(doc.lines.length > 0);
    assert.equal(doc.status === 'draft', doc.number === '', `${doc.id} numbering matches its status`);
    if (doc.status === 'paid') assert.equal(doc.kind, 'invoice');
    assert.ok(doc.dueDate >= doc.issueDate);
  }
  const converted = data.documents.filter((d) => d.convertedInvoiceId);
  assert.equal(converted.length, 1, 'the demo shows one already-converted estimate');
  const target = data.documents.find((d) => d.id === converted[0]?.convertedInvoiceId);
  assert.ok(target, 'the conversion link resolves');
  assert.equal(target?.sourceEstimateId, converted[0]?.id, 'the link is bidirectional');
});
