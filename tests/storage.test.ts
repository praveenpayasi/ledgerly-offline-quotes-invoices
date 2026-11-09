import assert from 'node:assert/strict';
import test from 'node:test';
import { backupFileName, readBackup, serializeBackup } from '../src/data/backup';
import { buildDemoData, emptyData } from '../src/data/demo';
import { makeEnvelope, parseAppData, parseEnvelope, SCHEMA_VERSION } from '../src/data/schema';
import { MemoryStore, SnapshotStorage, STORAGE_KEY } from '../src/data/storage';
import { issueDocument, saveDraft } from '../src/domain/documents';
import { baseData, docInput, expectOk, testCtx, TODAY } from './helpers';

const NOW = '2026-03-15T12:00:00.000Z';

/** A storage instance with a deterministic clock. */
const makeStorage = (store = new MemoryStore()) => ({ store, storage: new SnapshotStorage(store, STORAGE_KEY, () => NOW) });

test('an empty store reports empty rather than inventing data', async () => {
  const { storage } = makeStorage();
  assert.deepEqual(await storage.load(), { status: 'empty' });
});

test('save then load round-trips the data (the kill-and-relaunch path)', async () => {
  const { store, storage } = makeStorage();
  const data = buildDemoData(TODAY);
  await storage.save(data);

  // A fresh instance over the same key is exactly what a relaunch looks like.
  const reopened = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  const outcome = await reopened.load();
  assert.equal(outcome.status, 'loaded');
  if (outcome.status !== 'loaded') return;
  assert.equal(outcome.data.documents.length, data.documents.length);
  assert.equal(outcome.data.profile.name, data.profile.name);
  assert.equal(outcome.savedAt, NOW);
  assert.deepEqual(outcome.data, data);
});

test('the stored payload is a versioned envelope', async () => {
  const { store, storage } = makeStorage();
  await storage.save(emptyData());
  const raw = store.snapshotRaw();
  assert.ok(raw);
  const parsed = JSON.parse(raw ?? '{}');
  assert.equal(parsed.schemaVersion, SCHEMA_VERSION);
  assert.equal(parsed.app, 'ledgerly');
  assert.equal(parsed.savedAt, NOW);
  assert.ok(parsed.data);
});

test('writes are serialized and the last call wins', async () => {
  const store = new MemoryStore();
  const storage = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  const a = { ...emptyData(), profile: { ...emptyData().profile, name: 'First' } };
  const b = { ...emptyData(), profile: { ...emptyData().profile, name: 'Second' } };
  const c = { ...emptyData(), profile: { ...emptyData().profile, name: 'Third' } };

  // Fire three writes without awaiting: a burst, exactly like fast taps.
  await Promise.all([storage.save(a), storage.save(b), storage.save(c)]);

  const outcome = await storage.load();
  assert.equal(outcome.status, 'loaded');
  if (outcome.status !== 'loaded') return;
  assert.equal(outcome.data.profile.name, 'Third', 'an older snapshot must never land after a newer one');
  assert.equal(storage.isWriting, false);
});

test('a failed write rejects, is reported, and does not poison later writes', async () => {
  const store = new MemoryStore();
  const storage = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  store.failNextWrites = 1;

  await assert.rejects(storage.save(emptyData()), /Could not save your data/);
  assert.equal(store.snapshotRaw(), null, 'nothing was written');

  // The queue must still work afterwards.
  const good = { ...emptyData(), profile: { ...emptyData().profile, name: 'Recovered' } };
  await storage.save(good);
  const outcome = await storage.load();
  assert.equal(outcome.status, 'loaded');
  if (outcome.status !== 'loaded') return;
  assert.equal(outcome.data.profile.name, 'Recovered');
});

test('corrupt JSON is reported as invalid and the raw text is preserved for recovery', async () => {
  const store = new MemoryStore();
  store.seed('{not json at all');
  const storage = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  const outcome = await storage.load();
  assert.equal(outcome.status, 'invalid');
  if (outcome.status !== 'invalid') return;
  assert.match(outcome.error, /not valid JSON/);
  assert.equal(outcome.raw, '{not json at all', 'the damaged payload is handed back, not destroyed');
  assert.equal(store.snapshotRaw(), '{not json at all', 'loading never overwrites a bad snapshot');
});

test('a structurally valid but semantically wrong snapshot is rejected', async () => {
  const store = new MemoryStore();
  const broken = makeEnvelope(buildDemoData(TODAY), NOW) as unknown as { data: { profile: { currency: string } } };
  broken.data.profile.currency = 'GBP'; // not a supported currency
  store.seed(JSON.stringify(broken));
  const storage = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  const outcome = await storage.load();
  assert.equal(outcome.status, 'invalid');
  if (outcome.status !== 'invalid') return;
  assert.match(outcome.error, /currency/);
});

test('a snapshot from a newer schema is refused rather than half-read', async () => {
  const store = new MemoryStore();
  store.seed(JSON.stringify({ ...makeEnvelope(emptyData(), NOW), schemaVersion: SCHEMA_VERSION + 1 }));
  const storage = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  const outcome = await storage.load();
  assert.equal(outcome.status, 'invalid');
  if (outcome.status !== 'invalid') return;
  assert.match(outcome.error, /newer version/);
});

test('clear removes the snapshot', async () => {
  const { store, storage } = makeStorage();
  await storage.save(emptyData());
  await storage.clear();
  assert.equal(store.snapshotRaw(), null);
  assert.deepEqual(await storage.load(), { status: 'empty' });
});

test('parseAppData rejects every shape of malformed input', () => {
  const cases: [unknown, RegExp][] = [
    [null, /Ledgerly data object/],
    ['a string', /Ledgerly data object/],
    [{}, /profile/],
    [{ ...emptyData(), customers: 'nope' }, /customers: expected a list/],
    [{ ...emptyData(), documents: [{}] }, /documents\[0\]/],
    [{ ...emptyData(), profile: { ...emptyData().profile, name: '' } }, /business name is required/],
    [{ ...emptyData(), profile: { ...emptyData().profile, nextInvoiceNumber: 0 } }, /out of range/],
    [{ ...emptyData(), profile: { ...emptyData().profile, nextInvoiceNumber: 1.5 } }, /whole number/],
    [{ ...emptyData(), theme: 'neon' }, /theme/],
  ];
  for (const [value, pattern] of cases) {
    const result = parseAppData(value, NOW);
    assert.equal(result.ok, false, `expected rejection for ${JSON.stringify(value)?.slice(0, 40)}`);
    if (result.ok) continue;
    assert.match(result.error, pattern);
  }
});

test('parseAppData rejects duplicate ids', () => {
  const data = buildDemoData(TODAY);
  const first = data.customers[0];
  assert.ok(first);
  const broken = { ...data, customers: [...data.customers, { ...first }] };
  const result = parseAppData(broken, NOW);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /duplicate id/);
});

test('parseAppData recomputes totals so an imported file cannot claim a wrong amount', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  const tampered = {
    ...data,
    documents: data.documents.map((d) => ({ ...d, totals: { ...d.totals, totalCents: 1 } })),
  };
  const result = parseAppData(tampered, NOW);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.data.documents[0]?.totals.totalCents, 20_000, 'the line items decide the total, not the file');
});

test('parseAppData pushes numbering past anything already issued', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data; // INV-0001, next = 2
  data = expectOk(saveDraft(data, docInput(), 'doc-2', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-2', testCtx())).data; // INV-0002, next = 3

  // Simulate a file that was edited by hand to reuse a number.
  const rewound = { ...data, profile: { ...data.profile, nextInvoiceNumber: 1 } };
  const result = parseAppData(rewound, NOW);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.data.profile.nextInvoiceNumber, 3, 'a restored backup can never reissue INV-0001');
});

test('parseAppData rejects an issued document without a number and a due date before the issue date', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;

  const noNumber = { ...data, documents: data.documents.map((d) => ({ ...d, number: '' })) };
  const a = parseAppData(noNumber, NOW);
  assert.equal(a.ok, false);
  if (!a.ok) assert.match(a.error, /must have a number/);

  const badDates = { ...data, documents: data.documents.map((d) => ({ ...d, dueDate: '2020-01-01' })) };
  const b = parseAppData(badDates, NOW);
  assert.equal(b.ok, false);
  if (!b.ok) assert.match(b.error, /due date is before/);
});

test('parseEnvelope requires a schemaVersion and the ledgerly marker', () => {
  assert.equal(parseEnvelope({ data: emptyData() }, NOW).ok, false);
  assert.equal(parseEnvelope({ schemaVersion: 1, app: 'something-else', data: emptyData() }, NOW).ok, false);
  assert.equal(parseEnvelope(makeEnvelope(emptyData(), NOW), NOW).ok, true);
});

test('a backup round-trips exactly', () => {
  const data = buildDemoData(TODAY);
  const text = serializeBackup(data, NOW);
  const result = readBackup(text, NOW);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.data, data);
  assert.equal(result.preview.businessName, data.profile.name);
  assert.equal(result.preview.documentCount, data.documents.length);
  assert.equal(result.preview.customerCount, data.customers.length);
  assert.ok(result.preview.currencies.length >= 2);
});

test('a malformed backup is rejected with a readable reason and never half-applied', () => {
  const cases: [string, RegExp][] = [
    ['', /empty/],
    ['   ', /empty/],
    ['not json', /not valid JSON/],
    ['[]', /backup object/],
    ['{"schemaVersion":"one","data":{}}', /schemaVersion/],
    [JSON.stringify({ schemaVersion: 1, app: 'ledgerly', data: { profile: {} } }), /could not be read/],
    [JSON.stringify({ schemaVersion: 99, app: 'ledgerly', data: emptyData() }), /newer version/],
  ];
  for (const [text, pattern] of cases) {
    const result = readBackup(text, NOW);
    assert.equal(result.ok, false, `expected rejection for ${JSON.stringify(text).slice(0, 40)}`);
    if (result.ok) continue;
    assert.match(result.error, pattern);
  }
});

test('restoring a rejected backup leaves the original snapshot untouched', async () => {
  const store = new MemoryStore();
  const storage = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  const original = buildDemoData(TODAY);
  await storage.save(original);
  const before = store.snapshotRaw();

  // The UI path: parse first, only replace on success. A bad file never reaches save().
  const parsed = readBackup('{"schemaVersion":1,"data":{"profile":{}}}', NOW);
  assert.equal(parsed.ok, false);

  assert.equal(store.snapshotRaw(), before, 'the stored snapshot is byte-identical');
  const outcome = await storage.load();
  assert.equal(outcome.status, 'loaded');
  if (outcome.status !== 'loaded') return;
  assert.deepEqual(outcome.data, original);
});

test('a valid backup replaces the snapshot atomically', async () => {
  const store = new MemoryStore();
  const storage = new SnapshotStorage(store, STORAGE_KEY, () => NOW);
  await storage.save(buildDemoData(TODAY));

  const incoming = { ...emptyData(), profile: { ...emptyData().profile, name: 'Imported Books' } };
  const parsed = readBackup(serializeBackup(incoming, NOW), NOW);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  await storage.replace(parsed.data);

  const outcome = await storage.load();
  assert.equal(outcome.status, 'loaded');
  if (outcome.status !== 'loaded') return;
  assert.equal(outcome.data.profile.name, 'Imported Books');
  assert.equal(outcome.data.documents.length, 0, 'the old documents are gone, not merged');
});

test('backupFileName is filesystem safe', () => {
  assert.equal(backupFileName('Alder Studio', NOW), 'alder-studio-backup-2026-03-15.json');
  assert.equal(backupFileName('A/B\\C:*?"<>|', NOW), 'a-b-c-backup-2026-03-15.json');
  assert.equal(backupFileName('', NOW), 'ledgerly-backup-2026-03-15.json');
  assert.equal(backupFileName('!!!', NOW), 'ledgerly-backup-2026-03-15.json');
});

test('the demo dataset is deterministic and validates against the schema', () => {
  const a = buildDemoData(TODAY);
  const b = buildDemoData(TODAY);
  assert.deepEqual(a, b, 'two builds for the same day must be identical');
  assert.equal(a.sampleData, true);

  const parsed = parseAppData(a, NOW);
  assert.equal(parsed.ok, true, parsed.ok ? '' : parsed.error);

  const other = buildDemoData('2026-04-15');
  assert.notDeepEqual(a.documents[0]?.issueDate, other.documents[0]?.issueDate, 'dates follow the given day');
});

test('resetting to an empty book clears everything but keeps the theme', () => {
  const empty = emptyData('dark');
  assert.equal(empty.customers.length, 0);
  assert.equal(empty.catalog.length, 0);
  assert.equal(empty.documents.length, 0);
  assert.equal(empty.sampleData, false);
  assert.equal(empty.theme, 'dark');
  assert.equal(empty.profile.nextInvoiceNumber, 1);
  assert.equal(parseAppData(empty, NOW).ok, true);
});
