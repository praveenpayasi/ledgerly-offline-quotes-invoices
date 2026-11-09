import { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

/** Side-by-side fields that collapse to a single column on narrow screens. */
export function FieldRow({ children }: { children: ReactNode }) {
  const { isWide, spacing } = useTheme();
  return (
    <View style={{ flexDirection: isWide ? 'row' : 'column', gap: spacing.md }}>{children}</View>
  );
}

export function Field({ children, flex = 1 }: { children: ReactNode; flex?: number }) {
  const { isWide } = useTheme();
  return <View style={{ flex: isWide ? flex : undefined }}>{children}</View>;
}

export function KeyValue({
  label,
  value,
  testID,
  localizeValue = false,
}: {
  label: string;
  value: string;
  testID?: string;
  localizeValue?: boolean;
}) {
  const { spacing } = useTheme();
  const { labelValue, t } = useI18n();
  const localizedLabel = t(label);
  const localizedValue = localizeValue ? t(value) : value;
  return (
    <View
      style={{ gap: 2, paddingVertical: spacing.xs }}
      testID={testID}
      accessible
      accessibilityLabel={labelValue(label, value, localizeValue)}>
      <AppText variant="overline" tone="muted">
        {localizedLabel.toUpperCase()}
      </AppText>
      <AppText variant="body" localize={false}>{localizedValue}</AppText>
    </View>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  const { spacing } = useTheme();
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
      <AppText variant="heading" accessibilityRole="header">
        {t(title)}
      </AppText>
      {action}
    </View>
  );
}
