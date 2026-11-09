import { useLocalSearchParams } from 'expo-router';
import { ClientEditorScreen } from '../../screens/ClientEditorScreen';

/** `/client/new` creates, `/client/<id>` edits. */
export default function ClientRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ClientEditorScreen id={Array.isArray(id) ? (id[0] ?? 'new') : (id ?? 'new')} />;
}
