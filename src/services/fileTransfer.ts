import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { describeError, PickOutcome, TransferOutcome } from './types';

/**
 * Native (Android / iOS) implementation of "save a text file" and "open a text file".
 *
 * There is no silent write to the user's Downloads folder on either platform, so
 * "export" means: write into the app cache, then hand the file to the system share
 * sheet. The user chooses Files, Drive, Mail or anything else. We say exactly that
 * in the UI rather than claiming the file was saved somewhere.
 */

export async function saveTextFile(fileName: string, text: string, mimeType = 'application/json'): Promise<TransferOutcome> {
  try {
    const file = new File(Paths.cache, fileName);
    if (file.exists) file.delete();
    file.create({ overwrite: true, intermediates: true });
    await file.write(text);

    if (!(await Sharing.isAvailableAsync())) {
      return { status: 'done', detail: `Saved to app storage: ${file.uri}` };
    }
    await Sharing.shareAsync(file.uri, {
      mimeType,
      UTI: mimeType === 'application/pdf' ? 'com.adobe.pdf' : 'public.json',
      dialogTitle: fileName,
    });
    return { status: 'done', detail: 'Shared via the system share sheet.' };
  } catch (err) {
    return { status: 'error', error: describeError(err) };
  }
}

export async function pickTextFile(mimeType = 'application/json'): Promise<PickOutcome> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: [mimeType, 'text/plain', '*/*'],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled) return { status: 'cancelled' };
    const asset = result.assets[0];
    if (!asset) return { status: 'error', error: 'No file was returned by the picker.' };
    const text = await new File(asset.uri).text();
    return { status: 'picked', text, name: asset.name };
  } catch (err) {
    return { status: 'error', error: describeError(err) };
  }
}

/** Honest capability label used by the Backup screen. */
export const transferCapability = {
  exportLabel: 'Export & share',
  exportHint: 'Writes a JSON backup and opens the system share sheet so you can save it to Files, Drive or email.',
  importLabel: 'Import from a file',
};
