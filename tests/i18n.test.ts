import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDemoData, emptyData } from '../src/data/demo';
import { parseAppData } from '../src/data/schema';
import { composeAccessibilityLabel, MESSAGE_KEYS, MESSAGES, translate } from '../src/i18n/messages';
import { escapeHtml, renderDocumentHtml } from '../src/services/pdfHtml';
import { TODAY } from './helpers';

test('English is the default for new and demo books', () => {
  assert.equal(emptyData().language, 'en');
  assert.equal(buildDemoData(TODAY).language, 'en');
});

test('explicit language survives empty and demo book creation', () => {
  assert.equal(emptyData('dark', 'hi').language, 'hi');
  assert.equal(buildDemoData(TODAY, 'light', 'es').language, 'es');
});

test('old snapshots without a language field remain valid and default to English', () => {
  const legacy = buildDemoData(TODAY) as Partial<ReturnType<typeof buildDemoData>>;
  delete legacy.language;
  const parsed = parseAppData(legacy);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.data.language, 'en');
});

test('unsupported persisted languages are rejected', () => {
  const result = parseAppData({ ...emptyData(), language: 'fr' });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /language/);
});

test('every catalogue key has complete Hindi and Spanish text', () => {
  assert.ok(MESSAGE_KEYS.length >= 330);
  for (const key of MESSAGE_KEYS) {
    assert.ok(MESSAGES[key].hi.trim(), `missing Hindi: ${key}`);
    assert.ok(MESSAGES[key].es.trim(), `missing Spanish: ${key}`);
  }
});

test('core navigation and actions translate in Hindi and Spanish', () => {
  assert.equal(translate('hi', 'Documents'), 'दस्तावेज़');
  assert.equal(translate('hi', 'Save draft'), 'ड्राफ़्ट सहेजें');
  assert.equal(translate('es', 'Clients'), 'Clientes');
  assert.equal(translate('es', 'Backup and restore'), 'Copia de seguridad y restauración');
});

test('dynamic counts and status labels translate without losing numbers', () => {
  const hindiCount = translate('hi', 'Showing 4 of 7 clients');
  assert.ok(hindiCount.includes('4') && hindiCount.includes('7'));
  assert.match(translate('es', 'Show 23 more'), /23/);
  assert.equal(translate('hi', 'Status: Paid'), 'स्थिति: भुगतान किया गया');
  assert.equal(translate('es', 'Status: Overdue'), 'Estado: Vencido');
});

test('user data, currency codes, identifiers and filenames are preserved', () => {
  for (const language of ['hi', 'es'] as const) {
    assert.equal(translate(language, 'Alder Studio'), 'Alder Studio');
    assert.equal(translate(language, 'USD'), 'USD');
    assert.equal(translate(language, 'INV-0042'), 'INV-0042');
    assert.equal(translate(language, 'ledgerly-backup-2026-11-09.json'), 'ledgerly-backup-2026-11-09.json');
  }
});

test('Hindi printable invoice translates labels but preserves customer content', () => {
  const doc = buildDemoData(TODAY).documents.find((candidate) => candidate.kind === 'invoice');
  assert.ok(doc);
  if (!doc) return;
  const html = renderDocumentHtml(doc, { today: TODAY, language: 'hi', template: 'classic' });
  assert.match(html, /<html lang="hi">/);
  assert.ok(html.includes('चालान'));
  assert.ok(html.includes('विवरण'));
  assert.ok(html.includes('कुल देय'));
  assert.ok(html.includes(escapeHtml(doc.customer.name)));
  assert.ok(!/<script\b/i.test(html));
  assert.ok(!/https?:\/\//i.test(html));
});

test('Spanish printable estimate translates labels but preserves document number', () => {
  const doc = buildDemoData(TODAY).documents.find((candidate) => candidate.kind === 'estimate' && candidate.number);
  assert.ok(doc);
  if (!doc) return;
  const html = renderDocumentHtml(doc, { today: TODAY, language: 'es', template: 'modern' });
  assert.match(html, /<html lang="es">/);
  assert.ok(html.includes('Presupuesto'));
  assert.ok(html.includes('Válido hasta'));
  assert.ok(html.includes('Total del presupuesto'));
  assert.ok(html.includes(doc.number));
});

test('language selector copy is itself translated', () => {
  assert.equal(translate('hi', 'Language'), 'भाषा');
  assert.equal(translate('es', 'App and PDF language'), 'Idioma de la aplicación y del PDF');
});

test('composed accessibility labels localize app labels but preserve user values', () => {
  assert.equal(composeAccessibilityLabel('hi', 'Subtotal', '$517.75'), 'उप-योग: $517.75');
  assert.equal(composeAccessibilityLabel('es', 'Total', '$561.76'), 'Total: $561.76');
  assert.equal(composeAccessibilityLabel('hi', 'Business', 'Modern'), 'व्यवसाय: Modern');
  assert.equal(composeAccessibilityLabel('es', 'Billed to', 'Total: Fitness'), 'Facturado a: Total: Fitness');
});
