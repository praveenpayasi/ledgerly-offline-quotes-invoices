import { View } from 'react-native';
import { monthLabel } from '../domain/dates';
import { MonthBucket } from '../domain/dashboard';
import { formatMoney } from '../domain/money';
import { Currency } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

/**
 * Revenue chart drawn with plain views.
 *
 * No charting dependency and no SVG runtime: each bar is a `View` whose height is a
 * fraction of the tallest bucket. That keeps the bundle small, renders identically on
 * all three platforms, and avoids a native module the buyer would have to maintain.
 * The whole chart carries one summarising accessibility label because a screen reader
 * user gains nothing from 12 unlabelled rectangles.
 */
export function BarChart({
  months,
  currency,
  height = 108,
  testID = 'revenue-chart',
}: {
  months: MonthBucket[];
  currency: Currency;
  height?: number;
  testID?: string;
}) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  const max = months.reduce((m, b) => Math.max(m, b.paidCents + b.issuedCents), 0);

  const summary = months
    .map((b) => `${monthLabel(b.key)}: ${formatMoney(b.paidCents, currency)} paid, ${formatMoney(b.issuedCents, currency)} outstanding`)
    .join('. ');

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t(max === 0 ? 'Revenue chart: no activity in the last months.' : `Revenue chart. ${summary}`)}
      style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, height }}>
        {months.map((bucket) => {
          const total = bucket.paidCents + bucket.issuedCents;
          const scale = max === 0 ? 0 : total / max;
          const barHeight = Math.max(total > 0 ? 6 : 3, Math.round(scale * (height - 6)));
          const paidShare = total === 0 ? 0 : bucket.paidCents / total;
          return (
            <View key={bucket.key} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <View
                style={{
                  width: '100%',
                  maxWidth: 34,
                  height: barHeight,
                  borderRadius: radius.sm,
                  backgroundColor: total === 0 ? palette.chartTrack : palette.primarySoft,
                  overflow: 'hidden',
                  justifyContent: 'flex-end',
                }}>
                <View style={{ height: `${Math.round(paidShare * 100)}%`, backgroundColor: palette.primary }} />
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {months.map((bucket) => (
          <View key={bucket.key} style={{ flex: 1, alignItems: 'center' }}>
            <AppText variant="caption" tone="muted">
              {monthLabel(bucket.key)}
            </AppText>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: 2 }}>
        <Legend color={palette.primary} label="Paid" />
        <Legend color={palette.primarySoft} label="Outstanding" />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}
