import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { BarChart } from '../components/BarChart';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Divider, ListRow } from '../components/ListRow';
import { AppLogo } from '../components/AppLogo';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/FieldRow';
import { SegmentedControl } from '../components/SegmentedControl';
import { StatusPill } from '../components/StatusPill';
import { AppText } from '../components/Text';
import { useStore } from '../data/store';
import { recentDocuments, summarize } from '../domain/dashboard';
import { formatDate } from '../domain/dates';
import { displayStatus } from '../domain/documents';
import { formatMoney } from '../domain/money';
import { Currency } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

export function OverviewScreen() {
  const store = useStore();
  const { palette, spacing, isWide } = useTheme();
  const { t } = useI18n();
  const { data, today } = store;

  const summary = useMemo(() => summarize(data, today), [data, today]);
  const recent = useMemo(() => recentDocuments(data, 5), [data]);

  const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null);
  const active =
    summary.byCurrency.find((b) => b.currency === selectedCurrency) ?? summary.primary ?? null;

  return (
    <Screen testID="screen-overview">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <AppLogo size={44} />
        <View style={{ flex: 1 }}>
          <AppText variant="overline" tone="muted">
            LEDGERLY
          </AppText>
          <AppText variant="title" numberOfLines={1} testID="overview-business-name" localize={false}>
            {data.profile.name}
          </AppText>
        </View>
        <Pressable
          testID="overview-settings"
          accessibilityRole="button"
          accessibilityLabel={t('Open settings')}
          onPress={() => router.push('/settings')}
          hitSlop={10}>
          <Feather name="settings" size={20} color={palette.textMuted} />
        </Pressable>
      </View>

      {store.saveError ? (
        <Banner
          tone="danger"
          testID="overview-save-error"
          title="Your last change was not saved"
          message={store.saveError}
          onDismiss={store.dismissSaveError}
        />
      ) : null}

      {data.sampleData ? (
        <Banner
          tone="info"
          testID="overview-sample-banner"
          title="You are looking at sample data"
          message="Alder Studio and its clients are invented examples. Reset to an empty book in Settings when you are ready."
          action={{ label: 'Go to Settings', onPress: () => router.push('/settings'), testID: 'overview-sample-settings' }}
        />
      ) : null}

      {summary.byCurrency.length > 1 ? (
        <SegmentedControl
          label="Currency shown"
          testID="overview-currency"
          scrollable
          size="sm"
          value={active?.currency ?? data.profile.currency}
          onChange={(c) => setSelectedCurrency(c as Currency)}
          options={summary.byCurrency.map((b) => ({ value: b.currency, label: b.currency }))}
        />
      ) : null}

      <Card tone="primary" testID="overview-outstanding-card">
        <AppText variant="overline" style={{ color: palette.primaryText, opacity: 0.75 }}>
          {`OUTSTANDING ${active ? active.currency : data.profile.currency}`}
        </AppText>
        <AppText
          variant="display"
          testID="overview-outstanding-amount"
          style={{ color: palette.primaryText, marginTop: spacing.xs }}>
          {formatMoney(active?.outstandingCents ?? 0, active?.currency ?? data.profile.currency)}
        </AppText>
        <AppText variant="caption" style={{ color: palette.primaryText, opacity: 0.8, marginTop: 2 }}>
          {active && active.outstandingCount > 0
            ? `${active.outstandingCount} unpaid invoice${active.outstandingCount === 1 ? '' : 's'}${
                active.overdueCents > 0 ? ` \u00B7 ${formatMoney(active.overdueCents, active.currency)} overdue` : ''
              }`
            : 'Nothing is currently owed to you'}
        </AppText>

        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
          <Button
            label="New invoice"
            icon="file-plus"
            testID="overview-new-invoice"
            variant="secondary"
            size="lg"
            full
            labelLines={2}
            onPress={() => router.push('/document/edit?kind=invoice')}
            accessibilityHint="Opens a blank invoice editor"
          />
          <Button
            label="New estimate"
            icon="edit-3"
            testID="overview-new-estimate"
            variant="secondary"
            size="lg"
            full
            labelLines={2}
            onPress={() => router.push('/document/edit?kind=estimate')}
            accessibilityHint="Opens a blank estimate editor"
          />
        </View>
      </Card>

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: spacing.lg }}>
        <Card style={{ flex: isWide ? 1.4 : undefined }} testID="overview-chart-card">
          <SectionHeader title="Last 6 months" />
          <AppText variant="caption" tone="muted" style={{ marginBottom: spacing.md }}>
            {`Paid versus still outstanding, by issue month, in ${active?.currency ?? data.profile.currency}.`}
          </AppText>
          <BarChart months={active?.months ?? []} currency={active?.currency ?? data.profile.currency} />
        </Card>

        <View style={{ flex: isWide ? 1 : undefined, gap: spacing.lg }}>
          <Card testID="overview-paid-card">
            <AppText variant="overline" tone="muted">
              PAID (ALL TIME)
            </AppText>
            <AppText variant="title" testID="overview-paid-amount" style={{ marginTop: 2 }}>
              {formatMoney(active?.paidCents ?? 0, active?.currency ?? data.profile.currency)}
            </AppText>
          </Card>
          <Card testID="overview-counts-card">
            <View style={{ flexDirection: 'row', gap: spacing.lg }}>
              <Stat label="Drafts" value={String(active?.draftCount ?? 0)} testID="overview-stat-drafts" />
              <Stat label="Overdue" value={String(active?.overdueCount ?? 0)} testID="overview-stat-overdue" />
              <Stat label="Open quotes" value={String(summary.openEstimateCount)} testID="overview-stat-estimates" />
            </View>
          </Card>
        </View>
      </View>

      {summary.byCurrency.length > 1 ? (
        <AppText variant="caption" tone="muted" testID="overview-currency-note">
          Totals are kept separate per currency. Ledgerly never adds different currencies together, because it has no
          exchange rates.
        </AppText>
      ) : null}

      <Card padded={false} testID="overview-recent-card">
        <View style={{ padding: spacing.lg, paddingBottom: spacing.sm }}>
          <SectionHeader
            title="Recent documents"
            action={
              <Button
                label="See all"
                variant="ghost"
                size="sm"
                testID="overview-see-all"
                onPress={() => router.push('/documents')}
              />
            }
          />
        </View>
        {recent.length === 0 ? (
          <View style={{ padding: spacing.lg, paddingTop: 0 }}>
            <AppText variant="body" tone="muted">
              Nothing here yet. Create your first invoice or estimate with the buttons above.
            </AppText>
          </View>
        ) : (
          recent.map((doc, index) => (
            <View key={doc.id}>
              {index > 0 ? <Divider /> : null}
              <View style={{ paddingHorizontal: spacing.lg }}>
                <ListRow
                  testID={`overview-doc-${doc.id}`}
                  title={doc.number || `Draft ${doc.kind}`}
                  subtitle={`${doc.customer.name} \u00B7 ${formatDate(doc.issueDate)}`}
                  meta={formatMoney(doc.totals.totalCents, doc.currency)}
                  right={<StatusPill status={displayStatus(doc, today)} />}
                  accessibilityLabel={`${doc.kind} ${doc.number || 'draft'} for ${doc.customer.name}, ${formatMoney(
                    doc.totals.totalCents,
                    doc.currency,
                  )}`}
                  onPress={() => router.push(`/document/${doc.id}`)}
                />
              </View>
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

function Stat({ label, value, testID }: { label: string; value: string; testID: string }) {
  const { labelValue } = useI18n();
  return (
    <View style={{ flex: 1, gap: 2 }} testID={testID} accessible accessibilityLabel={labelValue(label, value)}>
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}
