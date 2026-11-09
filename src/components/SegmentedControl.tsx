import { Pressable, ScrollView, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Horizontal choice control used for kind/status/currency/template pickers.
 * Implemented with `radio` roles so assistive tech announces "2 of 4, selected".
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  testID,
  scrollable = false,
  size = 'md',
}: {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  label: string;
  testID: string;
  scrollable?: boolean;
  size?: 'sm' | 'md';
}) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  const controlHeight = size === 'sm' ? 36 : 42;

  const row = (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={t(label)}
      style={{ flexDirection: 'row', gap: spacing.xs, padding: 3, backgroundColor: palette.surfaceAlt, borderRadius: radius.md }}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            testID={`${testID}-${opt.value}`}
            accessibilityRole="radio"
            accessibilityLabel={t(opt.label)}
            accessibilityState={{ selected: active, checked: active }}
            onPress={() => onChange(opt.value)}
            style={({ pressed }) => ({
              paddingVertical: size === 'sm' ? spacing.xs + 2 : spacing.sm + 1,
              paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
              borderRadius: radius.sm,
              backgroundColor: active ? palette.surface : 'transparent',
              borderWidth: 1,
              borderColor: active ? palette.borderStrong : 'transparent',
              opacity: pressed ? 0.75 : 1,
              flexGrow: scrollable ? 0 : 1,
              alignItems: 'center',
            })}>
            <AppText variant="label" tone={active ? 'default' : 'muted'} numberOfLines={1}>
              {t(opt.label)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );

  if (!scrollable) return row;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0, minHeight: controlHeight }}
      contentContainerStyle={{ minHeight: controlHeight, paddingRight: spacing.md }}>
      {row}
    </ScrollView>
  );
}
