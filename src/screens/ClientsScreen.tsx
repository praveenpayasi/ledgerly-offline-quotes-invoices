import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Divider, ListRow } from '../components/ListRow';
import { Screen } from '../components/Screen';
import { SearchField } from '../components/SearchField';
import { SegmentedControl } from '../components/SegmentedControl';
import { AppText } from '../components/Text';
import { useStore } from '../data/store';
import { documentCountForCustomer, sortedCustomers } from '../domain/customers';
import { filterCustomers } from '../domain/search';
import { usePagedList } from '../hooks/usePagedList';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

export function ClientsScreen() {
  const { data } = useStore();
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'active' | 'all'>('active');

  const all = useMemo(() => sortedCustomers(data), [data]);
  const results = useMemo(() => filterCustomers(all, query, scope === 'all'), [all, query, scope]);
  const page = usePagedList(results);
  const archivedCount = all.filter((c) => c.archived).length;

  return (
    <Screen testID="screen-clients">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <AppText variant="title" accessibilityRole="header">
          Clients
        </AppText>
        <Button label="Add client" icon="user-plus" size="sm" testID="clients-add" onPress={() => router.push('/client/new')} />
      </View>

      <SearchField
        testID="clients-search"
        label="Search clients by name, email, phone or address"
        placeholder="Search clients"
        value={query}
        onChange={setQuery}
      />

      {archivedCount > 0 ? (
        <SegmentedControl
          label="Show archived clients"
          testID="clients-scope"
          size="sm"
          options={[
            { value: 'active', label: 'Active' },
            { value: 'all', label: `All (${all.length})` },
          ]}
          value={scope}
          onChange={setScope}
        />
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="caption" tone="muted" testID="clients-count">
          {t(`Showing ${page.visible.length} of ${results.length} client${results.length === 1 ? '' : 's'}`)}
        </AppText>
        <Button label="Service catalog" variant="ghost" size="sm" testID="clients-catalog" onPress={() => router.push('/catalog')} />
      </View>

      {results.length === 0 ? (
        <Card>
          <EmptyState
            icon="users"
            testID="clients-empty"
            title={all.length === 0 ? 'No clients yet' : 'No matches'}
            message={
              all.length === 0
                ? 'Add a client once and reuse their details on every document.'
                : 'No client matches that search.'
            }
            actionLabel={all.length === 0 ? 'Add your first client' : 'Clear search'}
            onAction={() => (all.length === 0 ? router.push('/client/new') : setQuery(''))}
          />
        </Card>
      ) : (
        <Card padded={false} testID="clients-list">
          {page.visible.map((customer, index) => {
            const used = documentCountForCustomer(data, customer.id);
            return (
              <View key={customer.id}>
                {index > 0 ? <Divider /> : null}
                <View style={{ paddingHorizontal: spacing.lg }}>
                  <ListRow
                    testID={`clients-row-${customer.id}`}
                    title={customer.name}
                    subtitle={customer.email || customer.phone || 'No contact details'}
                    meta={`${used}`}
                    accessibilityLabel={`${customer.name}${customer.archived ? ', archived' : ''}, ${used} document${
                      used === 1 ? '' : 's'
                    }`}
                    leading={
                      <View
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: radius.md,
                          backgroundColor: customer.archived ? palette.neutralSoft : palette.primarySoft,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                        <AppText variant="label" tone={customer.archived ? 'muted' : 'primary'}>
                          {customer.name.slice(0, 2).toUpperCase()}
                        </AppText>
                      </View>
                    }
                    right={
                      customer.archived ? (
                        <AppText variant="caption" tone="muted">
                          Archived
                        </AppText>
                      ) : (
                        <AppText variant="caption" tone="muted">
                          docs
                        </AppText>
                      )
                    }
                    onPress={() => router.push(`/client/${customer.id}`)}
                  />
                </View>
              </View>
            );
          })}
          {page.hasMore ? (
            <View style={{ padding: spacing.lg, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: palette.border }}>
              <Button
                label={`Show ${Math.min(page.remaining, 50)} more`}
                variant="secondary"
                testID="clients-show-more"
                accessibilityHint={`${page.remaining} more clients are not shown yet`}
                onPress={page.showMore}
                full
              />
            </View>
          ) : null}
        </Card>
      )}
    </Screen>
  );
}
