import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDemoData } from '../src/data/demo';
import { issueDocument, saveDraft } from '../src/domain/documents';
import { formatMoney } from '../src/domain/money';
import { Doc } from '../src/domain/types';
import {
  documentFileName,
  documentTitle,
  escapeHtml,
  escapeMultiline,
  renderDocumentHtml,
} from '../src/services/pdfHtml';
import { baseData, docInput, expectOk, findDoc, line, testCtx, TODAY } from './helpers';

const HOSTILE = `</style><script>alert('xss')</script><img src=x onerror="steal()">`;

test('escapeHtml neutralises every character that can break out of markup', () => {
  assert.equal(escapeHtml('&'), '&amp;');
  assert.equal(escapeHtml('<'), '&lt;');
  assert.equal(escapeHtml('>'), '&gt;');
  assert.equal(escapeHtml('"'), '&quot;');
  assert.equal(escapeHtml("'"), '&#39;');
  assert.equal(escapeHtml('`'), '&#96;');
  assert.equal(escapeHtml('/'), '&#47;');
  assert.equal(escapeHtml('Smith & Sons <Ltd>'), 'Smith &amp; Sons &lt;Ltd&gt;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
  assert.equal(escapeHtml(42), '42');
});

test('escapeHtml leaves Unicode, accents and currency symbols intact', () => {
  const input = 'Café Münster \u20B9 \u20AC $ \u00A5 \u4E2D\u6587 \u0939\u093F\u0928\u094D\u0926\u0940 \u2014 \u2713';
  assert.equal(escapeHtml(input), input, 'no character above ASCII is touched');
});

test('escapeMultiline escapes first, then converts newlines', () => {
  const out = escapeMultiline('Line <1>\nLine & 2');
  assert.equal(out, 'Line &lt;1&gt;<br />Line &amp; 2');
  assert.ok(!out.includes('<1>'));
});

/** Builds a real issued invoice carrying hostile text in every user-controlled field. */
function hostileDoc(): Doc {
  let data = baseData();
  data = {
    ...data,
    profile: { ...data.profile, name: `Biz ${HOSTILE}`, address: `Addr ${HOSTILE}`, email: 'a@b.example' },
    customers: data.customers.map((c) => ({
      ...c,
      name: `Client ${HOSTILE}`,
      address: `Street ${HOSTILE}\nCity ${HOSTILE}`,
      email: 'c@d.example',
    })),
  };
  data = expectOk(
    saveDraft(
      data,
      docInput({
        notes: `Notes ${HOSTILE}`,
        taxBp: 1850,
        discountBp: 500,
        lines: [line(`Item ${HOSTILE}`, 1500, 12_345, 'l1'), line('Plain item', 1000, 500, 'l2')],
      }),
      'doc-1',
      testCtx(),
    ),
  ).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;
  return findDoc(data, 'doc-1');
}

for (const template of ['classic', 'modern'] as const) {
  test(`${template} layout escapes every user-controlled field`, () => {
    const html = renderDocumentHtml(hostileDoc(), { template, today: TODAY });

    assert.ok(!html.includes('<script>'), 'no raw script tag survives');
    assert.ok(!html.includes('</script>'), 'no raw closing script tag survives');
    assert.ok(!html.includes('onerror="steal()"'), 'no raw event handler survives');
    assert.ok(!html.includes('<img src=x'), 'no injected element survives');

    // The only `</style>` in the output must be the one we emit ourselves.
    assert.equal(html.split('</style>').length - 1, 1, 'injected text cannot close our stylesheet');

    // The text itself is still present, just escaped.
    assert.ok(html.includes('&lt;script&gt;'), 'the hostile text is rendered as visible text');
    assert.ok(html.includes('Client &lt;&#47;style&gt;'), 'the client name is escaped, not dropped');
    assert.ok(html.includes('Smith') === false);
  });

  test(`${template} layout renders a complete, self-contained document`, () => {
    const doc = hostileDoc();
    const html = renderDocumentHtml(doc, { template, today: TODAY });

    assert.ok(html.startsWith('<!DOCTYPE html>'));
    assert.ok(html.includes('<meta charset="utf-8" />'), 'Unicode needs a declared charset');
    assert.ok(html.trimEnd().endsWith('</html>'));
    assert.ok(html.includes('@page'), 'print page geometry is defined');
    assert.ok(html.includes('display: table-header-group'), 'the table header repeats across pages');
    assert.ok(html.includes('page-break-inside: avoid'), 'rows and totals are not split across pages');

    // Fully offline: nothing is fetched at print time.
    assert.ok(!/<link\b/i.test(html), 'no external stylesheet');
    assert.ok(!/<script\b/i.test(html), 'no script at all');
    assert.ok(!/https?:\/\//i.test(html), 'no remote URL of any kind');
    assert.ok(!/@import/i.test(html), 'no remote font import');

    // Header, totals, notes and footer content.
    assert.ok(html.includes(doc.number), 'the document number appears');
    assert.equal(html.split(doc.number).length - 1 >= 2, true, 'number appears in the header and the footer');
    assert.ok(html.includes(escapeHtml(formatMoney(doc.totals.totalCents, doc.currency))), 'the grand total appears');
    assert.ok(html.includes('Subtotal'));
    assert.ok(html.includes('Discount'));
    assert.ok(html.includes('Tax ('));
    assert.ok(html.includes('Notes'));
    assert.ok(html.includes('Plain item'), 'every line item is rendered');
  });
}

test('the two layouts are genuinely different documents, not one with a swapped colour', () => {
  const doc = hostileDoc();
  const classic = renderDocumentHtml(doc, { template: 'classic', today: TODAY });
  const modern = renderDocumentHtml(doc, { template: 'modern', today: TODAY });
  assert.notEqual(classic, modern);
  assert.ok(classic.includes('c-head') && !classic.includes('m-band'));
  assert.ok(modern.includes('m-band') && !modern.includes('c-head'));
});

test('a draft is watermarked so it cannot be mistaken for an issued document', () => {
  let data = baseData();
  data = expectOk(saveDraft(data, docInput(), 'doc-1', testCtx())).data;
  const draft = findDoc(data, 'doc-1');

  const html = renderDocumentHtml(draft, { template: 'classic', today: TODAY });
  assert.ok(html.includes('class="watermark"'));
  assert.ok(html.includes('DRAFT'));
  assert.ok(html.includes('Draft'), 'the number slot reads Draft rather than being blank');

  const plain = renderDocumentHtml(draft, { template: 'classic', today: TODAY, markDrafts: false });
  assert.ok(!plain.includes('class="watermark"'));
});

test('an overdue invoice prints its derived status', () => {
  let data = baseData();
  data = expectOk(
    saveDraft(data, docInput({ issueDate: '2026-01-01', dueDate: '2026-02-01' }), 'doc-1', testCtx()),
  ).data;
  data = expectOk(issueDocument(data, 'doc-1', testCtx())).data;
  const doc = findDoc(data, 'doc-1');

  assert.ok(renderDocumentHtml(doc, { template: 'classic', today: TODAY }).includes('Overdue'));
  assert.ok(renderDocumentHtml(doc, { template: 'classic', today: '2026-01-15' }).includes('Issued'));
});

test('estimates and invoices use the right wording', () => {
  const data = buildDemoData(TODAY);
  const estimate = data.documents.find((d) => d.kind === 'estimate');
  const invoice = data.documents.find((d) => d.kind === 'invoice');
  assert.ok(estimate && invoice);
  if (!estimate || !invoice) return;

  assert.equal(documentTitle(estimate), 'Estimate');
  assert.equal(documentTitle(invoice), 'Invoice');

  const estHtml = renderDocumentHtml(estimate, { template: 'classic', today: TODAY });
  assert.ok(estHtml.includes('Valid until'));
  assert.ok(estHtml.includes('Prepared for'));
  assert.ok(estHtml.includes('Estimate total'));

  const invHtml = renderDocumentHtml(invoice, { template: 'classic', today: TODAY });
  assert.ok(invHtml.includes('Due '));
  assert.ok(invHtml.includes('Billed to'));
  assert.ok(invHtml.includes('Total due'));
});

test('every demo document renders without throwing, in both layouts', () => {
  const data = buildDemoData(TODAY);
  assert.ok(data.documents.length >= 10);
  for (const doc of data.documents) {
    for (const template of ['classic', 'modern'] as const) {
      const html = renderDocumentHtml(doc, { template, today: TODAY });
      assert.ok(html.length > 500, `${doc.id} ${template} produced suspiciously little HTML`);
      assert.ok(html.includes(escapeHtml(doc.customer.name)));
    }
  }
});

test('a document with 100 line items renders every row for multi-page printing', () => {
  let data = baseData();
  const lines = Array.from({ length: 100 }, (_, i) => line(`Service line ${i + 1}`, 1000, 1000 + i, `l${i}`));
  data = expectOk(saveDraft(data, docInput({ lines }), 'doc-1', testCtx())).data;
  const html = renderDocumentHtml(findDoc(data, 'doc-1'), { template: 'modern', today: TODAY });

  assert.equal(html.split('<tr>').length - 1, 101, '100 body rows plus the header row');
  assert.ok(html.includes('Service line 1<'));
  assert.ok(html.includes('Service line 100<'));
});

test('documentFileName is safe and informative', () => {
  const doc = hostileDoc();
  const name = documentFileName(doc);
  assert.ok(name.endsWith('.pdf'));
  assert.match(name, /^[A-Za-z0-9-]+\.pdf$/, 'no path separators, quotes or spaces');
  assert.ok(name.startsWith('Invoice-INV-0001'));
  assert.ok(name.length <= 84);
});
