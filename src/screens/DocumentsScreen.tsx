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
import { StatusPill } from '../components/StatusPill';
import { AppText } from '../components/Text';
import { useStore } from '../data/store';
import { formatDate } from '../domain/dates';
import { displayStatus } from '../domain/documents';
import { formatMoney } from '../domain/money';
import { DocFilter, emptyFilter, filterDocuments, isFilterActive, KindFilter, StatusFilter } from '../domain/search';
import { usePagedList } from '../hooks/usePagedList';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

const KIND_OPTIONS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'invoice', label: 'Invoices' },
  { value: 'estimate', label: 'Estimates' },
];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Any status' },
  { value: 'draft', label: 'Draft' },
  { value: 'issued', label: 'Issued' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'paid', label: 'Paid' },
  { value: 'void', label: 'Void' },
];

export function DocumentsScreen() {
  const { data, today } = useStore();
  const { palette, spacing } = useTheme();
  const { t } = useI18n();
  const [filter, setFilter] = useState<DocFilter>(emptyFilter);

  const results = useMemo(() => filterDocuments(data.documents, filter, today), [data.documents, filter, today]);
  const page = usePagedList(results);
  const filtering = isFilterActive(filter);

  return (
    <Screen testID="screen-documents">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <AppText variant="title" accessibilityRole="header">
          Documents
        </AppText>
        <Button
          label="New"
          icon="plus"
          size="sm"
          testID="documents-new"
          onPress={() => router.push('/document/edit?kind=invoice')}
        />
      </View>

      <SearchField
        testID="documents-search"
        label="Search documents by number, client, note or line item"
        placeholder="Search number, client or item"
        value={filter.query}
        onChange={(query) => setFilter((f) => ({ ...f, query }))}
      />

      <SegmentedControl
        label="Filter by document type"
        testID="documents-kind"
        size="sm"
        options={KIND_OPTIONS}
        value={filter.kind}
        onChange={(kind) => setFilter((f) => ({ ...f, kind }))}
      />
      <SegmentedControl
        label="Filter by status"
        testID="documents-status"
        size="sm"
        scrollable
        options={STATUS_OPTIONS}
        value={filter.status}
        onChange={(status) => setFilter((f) => ({ ...f, status }))}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="caption" tone="muted" testID="documents-count">
          {t(
            `Showing ${page.visible.length} of ${results.length} match${results.length === 1 ? '' : 'es'}${
              results.length === data.documents.length ? '' : ` \u00B7 ${data.documents.length} total`
            }`,
          )}
        </AppText>
        {filtering ? (
          <Button label="Clear filters" variant="ghost" size="sm" testID="documents-clear" onPress={() => setFilter(emptyFilter())} />
        ) : null}
      </View>

      {results.length === 0 ? (
        <Card>
          {data.documents.length === 0 ? (
            <EmptyState
              icon="file-text"
              testID="documents-empty"
              title="No documents yet"
              message="Create your first estimate or invoice. Everything stays on this device."
              actionLabel="Create an invoice"
              onAction={() => router.push('/document/edit?kind=invoice')}
            />
          ) : (
            <EmptyState
              icon="search"
              testID="documents-no-results"
              title="No matches"
              message="No document matches this search and filter combination."
              actionLabel="Clear filters"
              onAction={() => setFilter(emptyFilter())}
            />
          )}
        </Card>
      ) : (
        <Card padded={false} testID="documents-list">
          {page.visible.map((doc, index) => (
            <View key={doc.id}>
              {index > 0 ? <Divider /> : null}
              <View style={{ paddingHorizontal: spacing.lg }}>
                <ListRow
                  testID={`documents-row-${doc.id}`}
                  title={doc.number || `Draft ${doc.kind}`}
                  subtitle={`${doc.customer.name} \u00B7 ${formatDate(doc.issueDate)}`}
                  meta={formatMoney(doc.totals.totalCents, doc.currency)}
                  right={<StatusPill status={displayStatus(doc, today)} />}
                  accessibilityLabel={`${doc.kind} ${doc.number || 'draft'} for ${doc.customer.name}, ${formatMoney(
                    doc.totals.totalCents,
                    doc.currency,
                  )}, ${displayStatus(doc, today)}`}
                  onPress={() => router.push(`/document/${doc.id}`)}
                />
              </View>
            </View>
          ))}
          {page.hasMore ? (
            <View style={{ padding: spacing.lg, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: palette.border }}>
              <Button
                label={`Show ${Math.min(page.remaining, 50)} more`}
                variant="secondary"
                testID="documents-show-more"
                accessibilityHint={`${page.remaining} more documents are not shown yet`}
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
