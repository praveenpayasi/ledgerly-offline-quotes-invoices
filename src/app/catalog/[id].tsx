import { useLocalSearchParams } from 'expo-router';
import { CatalogItemEditorScreen } from '../../screens/CatalogItemEditorScreen';

export default function CatalogItemRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CatalogItemEditorScreen id={Array.isArray(id) ? (id[0] ?? 'new') : (id ?? 'new')} />;
}
