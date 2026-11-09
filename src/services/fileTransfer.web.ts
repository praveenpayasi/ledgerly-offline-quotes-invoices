import { describeError, PickOutcome, TransferOutcome } from './types';

/**
 * Web implementation. Here a real browser download and a real file upload are
 * possible, which is better than the native share sheet, so the wording differs.
 * `expo-sharing` cannot share local file URIs on web, so it is deliberately unused.
 */

export async function saveTextFile(fileName: string, text: string, mimeType = 'application/json'): Promise<TransferOutcome> {
  try {
    if (typeof document === 'undefined') return { status: 'error', error: 'Downloads are not available in this environment.' };
    const blob = new Blob([text], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.rel = 'noopener';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    // Give the browser a tick to start the download before the blob URL is released.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return { status: 'done', detail: `Downloaded ${fileName}.` };
  } catch (err) {
    return { status: 'error', error: describeError(err) };
  }
}

export async function pickTextFile(mimeType = 'application/json'): Promise<PickOutcome> {
  if (typeof document === 'undefined') return { status: 'error', error: 'File upload is not available in this environment.' };
  return new Promise<PickOutcome>((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = `${mimeType},application/json,.json,text/plain`;
    input.style.display = 'none';

    let settled = false;
    const finish = (outcome: PickOutcome) => {
      if (settled) return;
      settled = true;
      input.remove();
      resolve(outcome);
    };

    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        finish({ status: 'cancelled' });
        return;
      }
      file
        .text()
        .then((text) => finish({ status: 'picked', text, name: file.name }))
        .catch((err: unknown) => finish({ status: 'error', error: describeError(err) }));
    });

    // Browsers fire `cancel` on modern engines; older ones simply never fire anything,
    // which leaves the promise pending until the user tries again. That is acceptable
    // because no state has changed at this point.
    input.addEventListener('cancel', () => finish({ status: 'cancelled' }));

    document.body.appendChild(input);
    input.click();
  });
}

export const transferCapability = {
  exportLabel: 'Download backup',
  exportHint: 'Downloads a JSON backup through your browser.',
  importLabel: 'Upload a backup file',
};
