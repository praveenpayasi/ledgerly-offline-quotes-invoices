import { Doc, Language, Template } from '../domain/types';
import { documentFileName, renderDocumentHtml } from './pdfHtml';
import { describeError, TransferOutcome } from './types';

export interface ExportRequest {
  doc: Doc;
  template: Template;
  today: string;
  language: Language;
}

/**
 * Web "export" is the browser's own print dialog with "Save as PDF" selected.
 *
 * There is no PDF renderer in the browser we can call directly, and shipping a
 * JS PDF engine would add weight and a second layout to maintain. Using the same
 * HTML through the print pipeline keeps one layout source of truth. The UI says
 * "Print / Save as PDF" on web so nobody expects a silent .pdf download.
 *
 * A hidden same-origin iframe is used instead of `window.open` because pop-up
 * blockers routinely kill the second approach, and an iframe keeps the app page
 * (and its unsaved UI state) untouched.
 */
function printHtml(html: string, title: string): Promise<TransferOutcome> {
  return new Promise<TransferOutcome>((resolve) => {
    if (typeof document === 'undefined') {
      resolve({ status: 'error', error: 'Printing is not available in this environment.' });
      return;
    }
    let settled = false;
    const done = (outcome: TransferOutcome) => {
      if (settled) return;
      settled = true;
      resolve(outcome);
    };

    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('title', title);
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    frame.style.visibility = 'hidden';

    const cleanup = () => {
      // Keep the frame alive briefly: some engines need the document during printing.
      setTimeout(() => frame.remove(), 1000);
    };

    frame.onload = () => {
      try {
        const win = frame.contentWindow;
        if (!win) {
          cleanup();
          done({ status: 'error', error: 'The browser blocked the print preview.' });
          return;
        }
        win.focus();
        win.print();
        cleanup();
        done({ status: 'done', detail: 'Opened your browser print dialog. Choose "Save as PDF" to get a file.' });
      } catch (err) {
        cleanup();
        done({ status: 'error', error: describeError(err) });
      }
    };

    frame.srcdoc = html;
    document.body.appendChild(frame);

    // Guard against an onload that never fires (very old engines).
    setTimeout(() => {
      if (!settled) {
        cleanup();
        done({ status: 'error', error: 'The print preview did not open. Try your browser print command instead.' });
      }
    }, 8000);
  });
}

export async function exportPdf({ doc, template, today, language }: ExportRequest): Promise<TransferOutcome> {
  return printHtml(renderDocumentHtml(doc, { template, today, language }), documentFileName(doc));
}

export async function printDocument(request: ExportRequest): Promise<TransferOutcome> {
  return exportPdf(request);
}

export const exportCapability = {
  primaryLabel: 'Print / Save as PDF',
  primaryHint: 'Opens your browser print dialog. Choose "Save as PDF" to download a file.',
  secondaryLabel: 'Print',
  secondaryHint: 'Opens your browser print dialog.',
};
