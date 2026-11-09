import { useLocalSearchParams } from 'expo-router';
import { DocumentEditorScreen } from '../../screens/DocumentEditorScreen';
import { DocKind } from '../../domain/types';

/**
 * `/document/edit?id=...` edits an existing draft, `/document/edit?kind=invoice`
 * starts a new one. Params arrive as `string | string[]`, so they are narrowed here
 * and never trusted raw.
 */
export default function DocumentEditRoute() {
  const params = useLocalSearchParams<{ id?: string | string[]; kind?: string | string[] }>();
  const id = first(params.id);
  const kindParam = first(params.kind);
  const kind: DocKind = kindParam === 'estimate' ? 'estimate' : 'invoice';
  return <DocumentEditorScreen id={id} kind={kind} />;
}

const first = (value?: string | string[]): string | undefined =>
  Array.isArray(value) ? value[0] : value || undefined;
