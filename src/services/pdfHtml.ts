import { formatDate } from '../domain/dates';
import { displayStatus, STATUS_LABELS } from '../domain/documents';
import { formatMoney, formatPercentLabel, formatQuantity, lineAmountCents } from '../domain/money';
import { Doc, Language, Template } from '../domain/types';
import { translate } from '../i18n/messages';

/**
 * HTML generation for the printable document.
 *
 * Every value that originates from the user (client names, addresses, line
 * descriptions, notes, the business profile) is escaped before it reaches the
 * markup. A client called `Smith & Sons <Ltd>` must render as text, never as tags,
 * and a note containing `</style><script>` must not be able to break out of the
 * document. This matters on web, where the same HTML is injected into a print
 * window inside the app's own origin.
 */

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
  '/': '&#47;',
};

/** Escapes a string for use in HTML text content and quoted attribute values. */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"'`/]/g, (c) => ESCAPES[c] ?? c);
}

/** Escapes and turns newlines into `<br>` so multi-line addresses keep their shape. */
export function escapeMultiline(value: string): string {
  return escapeHtml(value).split('\n').join('<br />');
}

export interface RenderOptions {
  template?: Template;
  /** Local calendar date, used only to derive the overdue label. */
  today: string;
  /** Adds a visible watermark for drafts so a draft is never mistaken for a real invoice. */
  markDrafts?: boolean;
  /** Language for printable labels. User-entered content is never translated. */
  language?: Language;
}

const BASE_CSS = `
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  /* System font stack only. No remote font is fetched, so export works fully offline. */
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial,
    "Noto Sans Devanagari", "Nirmala UI", Mangal, "Noto Sans", sans-serif;
  font-size: 11pt;
  line-height: 1.45;
  color: #1c1c1a;
  background: #ffffff;
  -webkit-font-smoothing: antialiased;
}
@page { size: A4; margin: 14mm 12mm 18mm; }
.sheet { padding: 0; }
table.items { width: 100%; border-collapse: collapse; }
/* thead repeats on every printed page, so a long item list stays readable across pages. */
table.items thead { display: table-header-group; }
table.items tfoot { display: table-row-group; }
table.items tr { page-break-inside: avoid; }
.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.totals { width: 100%; margin-top: 10mm; page-break-inside: avoid; }
.totals td { padding: 3px 0; }
.notes { margin-top: 10mm; page-break-inside: avoid; }
.muted { color: #6b6b64; }
.doc-footer {
  margin-top: 12mm; padding-top: 4mm; border-top: 1px solid #ddd9cf;
  font-size: 8.5pt; color: #6b6b64; page-break-inside: avoid;
}
.watermark {
  position: fixed; top: 44%; left: 0; right: 0; text-align: center;
  font-size: 68pt; font-weight: 700; color: rgba(28,28,26,0.07);
  letter-spacing: 8px; transform: rotate(-18deg); pointer-events: none; z-index: 0;
}
.sheet > * { position: relative; z-index: 1; }
html[lang="hi"] .c-title,
html[lang="hi"] .m-title,
html[lang="hi"] .c-label,
html[lang="hi"] table.items th {
  letter-spacing: 0;
  text-transform: none;
}
`;

const CLASSIC_CSS = `
.c-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12mm;
  border-bottom: 2px solid #1E3A2F; padding-bottom: 6mm; }
.c-biz { font-size: 16pt; font-weight: 700; color: #1E3A2F; letter-spacing: -0.3px; }
.c-title { font-size: 20pt; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #1E3A2F; }
.c-meta { margin-top: 2mm; font-size: 9.5pt; }
.c-parties { display: flex; gap: 12mm; margin-top: 8mm; }
.c-parties > div { flex: 1; }
.c-label { font-size: 8pt; text-transform: uppercase; letter-spacing: 1.4px; color: #6b6b64; margin-bottom: 1.5mm; }
.c-name { font-weight: 600; }
table.items { margin-top: 9mm; }
table.items th { text-align: left; font-size: 8pt; text-transform: uppercase; letter-spacing: 1.2px;
  color: #6b6b64; border-bottom: 1px solid #1E3A2F; padding: 0 0 2mm; }
table.items td { padding: 2.6mm 0; border-bottom: 1px solid #ece9e1; vertical-align: top; }
.totals { margin-left: auto; width: 62mm; }
.totals .grand td { border-top: 2px solid #1E3A2F; font-weight: 700; font-size: 12.5pt; padding-top: 3mm; }
`;

const MODERN_CSS = `
.m-band { background: #1E3A2F; color: #F7F4EE; padding: 8mm; border-radius: 4mm; display: flex;
  justify-content: space-between; align-items: flex-start; gap: 10mm; }
.m-biz { font-size: 15pt; font-weight: 700; letter-spacing: -0.2px; }
.m-band .muted { color: rgba(247,244,238,0.72); }
.m-title { font-size: 11pt; text-transform: uppercase; letter-spacing: 3px; color: #E0A733; font-weight: 700; }
.m-number { font-size: 19pt; font-weight: 700; margin-top: 1mm; }
.m-cards { display: flex; gap: 5mm; margin-top: 6mm; }
.m-card { flex: 1; background: #F7F4EE; border: 1px solid #ece9e1; border-radius: 3mm; padding: 5mm; }
.c-label { font-size: 8pt; text-transform: uppercase; letter-spacing: 1.4px; color: #6b6b64; margin-bottom: 1.5mm; }
.c-name { font-weight: 600; }
table.items { margin-top: 8mm; }
table.items th { text-align: left; font-size: 8pt; text-transform: uppercase; letter-spacing: 1.2px;
  color: #F7F4EE; background: #2C5345; padding: 2.4mm 3mm; }
table.items th:first-child { border-radius: 2mm 0 0 2mm; }
table.items th:last-child { border-radius: 0 2mm 2mm 0; }
table.items td { padding: 2.8mm 3mm; border-bottom: 1px solid #ece9e1; vertical-align: top; }
table.items tbody tr:nth-child(even) td { background: #faf8f4; }
.totals { margin-left: auto; width: 68mm; background: #F7F4EE; border-radius: 3mm; padding: 5mm; }
.totals .grand td { border-top: 1px solid #ddd9cf; font-weight: 700; font-size: 12.5pt; padding-top: 3mm; color: #1E3A2F; }
`;

interface Row {
  description: string;
  qty: string;
  unit: string;
  amount: string;
}

function rowsOf(doc: Doc): Row[] {
  return doc.lines.map((l) => ({
    description: l.description,
    qty: formatQuantity(l.quantityMilli),
    unit: formatMoney(l.unitPriceCents, doc.currency),
    amount: formatMoney(lineAmountCents(l.quantityMilli, l.unitPriceCents), doc.currency),
  }));
}

const itemsTable = (doc: Doc, language: Language): string => {
  const rows = rowsOf(doc)
    .map(
      (r) => `<tr>
        <td>${escapeMultiline(r.description)}</td>
        <td class="num">${escapeHtml(r.qty)}</td>
        <td class="num">${escapeHtml(r.unit)}</td>
        <td class="num">${escapeHtml(r.amount)}</td>
      </tr>`,
    )
    .join('');
  return `<table class="items">
    <thead><tr>
      <th>${escapeHtml(translate(language, 'Description'))}</th><th class="num">${escapeHtml(translate(language, 'Qty'))}</th><th class="num">${escapeHtml(translate(language, 'Unit price'))}</th><th class="num">${escapeHtml(translate(language, 'Amount'))}</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
};

const totalsTable = (doc: Doc, language: Language): string => {
  const money = (c: number) => escapeHtml(formatMoney(c, doc.currency));
  const row = (label: string, value: string, cls = '') =>
    `<tr class="${cls}"><td class="muted">${escapeHtml(label)}</td><td class="num">${value}</td></tr>`;
  const parts = [row(translate(language, 'Subtotal'), money(doc.totals.subtotalCents))];
  if (doc.discountBp > 0) parts.push(row(translate(language, `Discount (${formatPercentLabel(doc.discountBp)})`), `-${money(doc.totals.discountCents)}`));
  if (doc.discountBp > 0) parts.push(row(translate(language, 'Taxable amount'), money(doc.totals.taxableCents)));
  if (doc.taxBp > 0) parts.push(row(translate(language, `Tax (${formatPercentLabel(doc.taxBp)})`), money(doc.totals.taxCents)));
  parts.push(row(translate(language, doc.kind === 'invoice' ? 'Total due' : 'Estimate total'), money(doc.totals.totalCents), 'grand'));
  return `<table class="totals">${parts.join('')}</table>`;
};

const notesBlock = (doc: Doc, language: Language): string =>
  doc.notes.trim()
    ? `<div class="notes"><div class="c-label">${escapeHtml(translate(language, 'Notes'))}</div><div>${escapeMultiline(doc.notes.trim())}</div></div>`
    : '';

const footerBlock = (doc: Doc, title: string, language: Language): string =>
  `<div class="doc-footer">
     ${escapeHtml(title)} ${escapeHtml(doc.number || translate(language, 'Draft'))} &middot; ${escapeHtml(doc.business.name)}
     &middot; ${escapeHtml(translate(language, `Issued ${formatDate(doc.issueDate)}`))}
     &middot; ${escapeHtml(translate(language, `${doc.kind === 'invoice' ? 'Due' : 'Valid until'} ${formatDate(doc.dueDate)}`))}
     &middot; ${escapeHtml(translate(language, 'Total'))} ${escapeHtml(formatMoney(doc.totals.totalCents, doc.currency))}
   </div>`;

function classicBody(doc: Doc, title: string, statusLabel: string, language: Language): string {
  return `<div class="sheet">
    <div class="c-head">
      <div>
        <div class="c-biz">${escapeHtml(doc.business.name)}</div>
        <div class="c-meta muted">${escapeMultiline(doc.business.address)}</div>
        ${doc.business.email ? `<div class="c-meta muted">${escapeHtml(doc.business.email)}</div>` : ''}
      </div>
      <div style="text-align:right">
        <div class="c-title">${escapeHtml(title)}</div>
        <div class="c-meta"><strong>${escapeHtml(doc.number || translate(language, 'Draft'))}</strong></div>
        <div class="c-meta muted">${escapeHtml(translate(language, `Status: ${statusLabel}`))}</div>
        <div class="c-meta muted">${escapeHtml(translate(language, `Issued ${formatDate(doc.issueDate)}`))}</div>
        <div class="c-meta muted">${escapeHtml(translate(language, `${doc.kind === 'invoice' ? 'Due' : 'Valid until'} ${formatDate(doc.dueDate)}`))}</div>
      </div>
    </div>
    <div class="c-parties">
      <div>
        <div class="c-label">${escapeHtml(translate(language, doc.kind === 'invoice' ? 'Billed to' : 'Prepared for'))}</div>
        <div class="c-name">${escapeHtml(doc.customer.name)}</div>
        <div class="muted">${escapeMultiline(doc.customer.address)}</div>
        ${doc.customer.email ? `<div class="muted">${escapeHtml(doc.customer.email)}</div>` : ''}
      </div>
      <div>
        <div class="c-label">${escapeHtml(translate(language, 'Amount'))}</div>
        <div class="c-name" style="font-size:15pt">${escapeHtml(formatMoney(doc.totals.totalCents, doc.currency))}</div>
        <div class="muted">${escapeHtml(doc.currency)}</div>
      </div>
    </div>
    ${itemsTable(doc, language)}
    ${totalsTable(doc, language)}
    ${notesBlock(doc, language)}
    ${footerBlock(doc, title, language)}
  </div>`;
}

function modernBody(doc: Doc, title: string, statusLabel: string, language: Language): string {
  return `<div class="sheet">
    <div class="m-band">
      <div>
        <div class="m-biz">${escapeHtml(doc.business.name)}</div>
        <div class="muted">${escapeMultiline(doc.business.address)}</div>
        ${doc.business.email ? `<div class="muted">${escapeHtml(doc.business.email)}</div>` : ''}
      </div>
      <div style="text-align:right">
        <div class="m-title">${escapeHtml(title)}</div>
        <div class="m-number">${escapeHtml(doc.number || translate(language, 'Draft'))}</div>
        <div class="muted">${escapeHtml(statusLabel)}</div>
      </div>
    </div>
    <div class="m-cards">
      <div class="m-card">
        <div class="c-label">${escapeHtml(translate(language, doc.kind === 'invoice' ? 'Billed to' : 'Prepared for'))}</div>
        <div class="c-name">${escapeHtml(doc.customer.name)}</div>
        <div class="muted">${escapeMultiline(doc.customer.address)}</div>
        ${doc.customer.email ? `<div class="muted">${escapeHtml(doc.customer.email)}</div>` : ''}
      </div>
      <div class="m-card">
        <div class="c-label">${escapeHtml(translate(language, 'Dates'))}</div>
        <div>${escapeHtml(translate(language, `Issued ${formatDate(doc.issueDate)}`))}</div>
        <div>${escapeHtml(translate(language, `${doc.kind === 'invoice' ? 'Due' : 'Valid until'} ${formatDate(doc.dueDate)}`))}</div>
      </div>
      <div class="m-card">
        <div class="c-label">${escapeHtml(translate(language, doc.kind === 'invoice' ? 'Total due' : 'Estimate total'))}</div>
        <div class="c-name" style="font-size:15pt">${escapeHtml(formatMoney(doc.totals.totalCents, doc.currency))}</div>
        <div class="muted">${escapeHtml(doc.currency)}</div>
      </div>
    </div>
    ${itemsTable(doc, language)}
    ${totalsTable(doc, language)}
    ${notesBlock(doc, language)}
    ${footerBlock(doc, title, language)}
  </div>`;
}

export const documentTitle = (doc: Doc, language: Language = 'en'): string =>
  translate(language, doc.kind === 'invoice' ? 'Invoice' : 'Estimate');

/** Filename used for the exported PDF and the native share sheet. */
export const documentFileName = (doc: Doc): string => {
  const base = `${documentTitle(doc, 'en')}-${doc.number || 'draft'}-${doc.customer.name}`;
  const safe = base.replace(/[^A-Za-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return `${safe.slice(0, 80) || 'ledgerly-document'}.pdf`;
};

/**
 * Builds a complete, self-contained HTML document.
 * No remote stylesheet, script or font is referenced, so printing works with the
 * device offline and nothing about the document leaves the device.
 */
export function renderDocumentHtml(doc: Doc, options: RenderOptions): string {
  const template: Template = options.template ?? doc.template ?? 'classic';
  const language = options.language ?? 'en';
  const title = documentTitle(doc, language);
  const statusLabel = translate(language, STATUS_LABELS[displayStatus(doc, options.today)]);
  const body =
    template === 'modern'
      ? modernBody(doc, title, statusLabel, language)
      : classicBody(doc, title, statusLabel, language);
  const css = BASE_CSS + (template === 'modern' ? MODERN_CSS : CLASSIC_CSS);
  const watermark =
    options.markDrafts !== false && doc.status === 'draft'
      ? `<div class="watermark">${escapeHtml(translate(language, 'DRAFT'))}</div>`
      : '';
  const headTitle = escapeHtml(`${title} ${doc.number || translate(language, 'Draft')} - ${doc.customer.name}`);

  return `<!DOCTYPE html>
<html lang="${language}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${headTitle}</title>
<style>${css}</style>
</head>
<body>
${watermark}
${body}
</body>
</html>`;
}
