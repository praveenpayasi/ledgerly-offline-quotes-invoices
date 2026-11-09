import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Divider, ListRow } from '../components/ListRow';
import { Screen } from '../components/Screen';
import { AppText } from '../components/Text';
import { useStore } from '../data/store';
import { sortedCatalog } from '../domain/catalog';
import { formatMoney } from '../domain/money';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

export function CatalogScreen() {
  const { data } = useStore();
  const { spacing } = useTheme();
  const { t } = useI18n();
  const items = useMemo(() => sortedCatalog(data), [data]);

  return (
    <Screen testID="screen-catalog">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <AppText variant="title" accessibilityRole="header">
          Service catalog
        </AppText>
        <Button label="Add item" icon="plus" size="sm" testID="catalog-add" onPress={() => router.push('/catalog/new')} />
      </View>

      <AppText variant="caption" tone="muted">
        {t(
          `Saved services and products you can drop into a document. Prices are shown in your default currency (${data.profile.currency}) and are copied into a document, so editing an item never changes a document you already created.`,
        )}
      </AppText>

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon="bookmark"
            testID="catalog-empty"
            title="Your catalog is empty"
            message="Save the services you bill most often so you can add them to a document in one tap."
            actionLabel="Add your first item"
            onAction={() => router.push('/catalog/new')}
          />
        </Card>
      ) : (
        <Card padded={false} testID="catalog-list">
          {items.map((item, index) => (
            <View key={item.id}>
              {index > 0 ? <Divider /> : null}
              <View style={{ paddingHorizontal: spacing.lg }}>
                <ListRow
                  testID={`catalog-row-${item.id}`}
                  title={item.name}
                  subtitle={item.description || 'No description'}
                  meta={formatMoney(item.unitPriceCents, data.profile.currency)}
                  onPress={() => router.push(`/catalog/${item.id}`)}
                />
              </View>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
