import { AppData, Result } from '../domain/types';
import { makeEnvelope, parseEnvelope, SCHEMA_VERSION } from './schema';

export interface BackupPreview {
  savedAt: string;
  schemaVersion: number;
  businessName: string;
  customerCount: number;
  catalogCount: number;
  documentCount: number;
  issuedCount: number;
  currencies: string[];
}

/** Pretty-printed so a buyer can diff or hand-inspect a backup file. */
export function serializeBackup(data: AppData, now: string): string {
  return `${JSON.stringify(makeEnvelope(data, now), null, 2)}\n`;
}

export const backupFileName = (businessName: string, now: string): string => {
  const slug =
    businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'ledgerly';
  return `${slug}-backup-${now.slice(0, 10)}.json`;
};

/**
 * Parses and fully validates a backup file *before* anything is replaced.
 *
 * This is the whole point of the preview/confirm flow: a malformed or hostile file
 * fails here, the caller shows the reason, and the existing book is still untouched.
 * The restore itself is a single validated replace, so there is no half-applied state.
 */
export function readBackup(text: string, now: string): Result<{ data: AppData; preview: BackupPreview }> {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, error: 'That file is empty.' };
  if (trimmed.length > 8_000_000) return { ok: false, error: 'That file is too large to be a Ledgerly backup.' };

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'That file is not valid JSON, so it cannot be a Ledgerly backup.' };
  }

  const result = parseEnvelope(parsed, now);
  if (!result.ok) return { ok: false, error: `This backup could not be read. ${result.error}` };

  const { data, savedAt } = result.envelope;
  return {
    ok: true,
    data,
    preview: {
      savedAt,
      schemaVersion: SCHEMA_VERSION,
      businessName: data.profile.name,
      customerCount: data.customers.length,
      catalogCount: data.catalog.length,
      documentCount: data.documents.length,
      issuedCount: data.documents.filter((d) => d.status !== 'draft').length,
      currencies: [...new Set(data.documents.map((d) => d.currency))].sort(),
    },
  };
}
