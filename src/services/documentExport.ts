import { File } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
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
 * Native PDF export.
 *
 * `Print.printToFileAsync` renders the HTML with the platform web view and writes a
 * real PDF into the app cache. The generated file has a random name, so it is renamed
 * to something the recipient will recognise before it reaches the share sheet.
 */
export async function exportPdf({ doc, template, today, language }: ExportRequest): Promise<TransferOutcome> {
  try {
    const html = renderDocumentHtml(doc, { template, today, language });
    const { uri } = await Print.printToFileAsync({ html });

    let shareUri = uri;
    try {
      const file = new File(uri);
      const target = documentFileName(doc);
      const existing = new File(file.parentDirectory, target);
      if (existing.exists) existing.delete();
      file.rename(target);
      shareUri = file.uri;
    } catch {
      // A rename failure is cosmetic only: fall back to the generated name.
      shareUri = uri;
    }

    if (!(await Sharing.isAvailableAsync())) {
      return { status: 'done', detail: `PDF saved to ${shareUri}` };
    }
    await Sharing.shareAsync(shareUri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: documentFileName(doc),
    });
    return { status: 'done', detail: 'PDF created and shared.' };
  } catch (err) {
    return { status: 'error', error: describeError(err) };
  }
}

/** Opens the OS print dialog (AirPrint on iOS, the print service on Android). */
export async function printDocument({ doc, template, today, language }: ExportRequest): Promise<TransferOutcome> {
  try {
    await Print.printAsync({ html: renderDocumentHtml(doc, { template, today, language }) });
    return { status: 'done', detail: 'Sent to the print dialog.' };
  } catch (err) {
    // iOS rejects when the user dismisses the print sheet without printing.
    const message = describeError(err);
    if (/cancel|dismiss/i.test(message)) return { status: 'cancelled' };
    return { status: 'error', error: message };
  }
}

export const exportCapability = {
  primaryLabel: 'Export PDF',
  primaryHint: 'Creates a PDF file and opens the system share sheet.',
  secondaryLabel: 'Print',
  secondaryHint: 'Opens the system print dialog.',
};
