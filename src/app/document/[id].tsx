import { useLocalSearchParams } from 'expo-router';
import { DocumentDetailScreen } from '../../screens/DocumentDetailScreen';

export default function DocumentDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DocumentDetailScreen id={Array.isArray(id) ? (id[0] ?? '') : (id ?? '')} />;
}
