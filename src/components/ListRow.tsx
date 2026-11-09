import { Feather } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

/** Tappable list row with a 48pt minimum target and a single combined a11y label. */
export function ListRow({
  title,
  subtitle,
  meta,
  right,
  onPress,
  testID,
  accessibilityLabel,
  showChevron = true,
  leading,
  translateTitle = false,
  translateSubtitle = false,
  translateMeta = false,
}: {
  title: string;
  subtitle?: string;
  meta?: string;
  right?: ReactNode;
  onPress?: () => void;
  testID: string;
  accessibilityLabel?: string;
  showChevron?: boolean;
  leading?: ReactNode;
  translateTitle?: boolean;
  translateSubtitle?: boolean;
  translateMeta?: boolean;
}) {
  const { palette, spacing } = useTheme();
  const { t } = useI18n();
  const defaultAccessibilityLabel = [
    translateTitle ? t(title) : title,
    subtitle ? (translateSubtitle ? t(subtitle) : subtitle) : undefined,
    meta ? (translateMeta ? t(meta) : meta) : undefined,
  ]
    .filter(Boolean)
    .join(', ');
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56 }}>
      {leading}
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyStrong" numberOfLines={1} localize={false}>
          {translateTitle ? t(title) : title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1} localize={false}>
            {translateSubtitle ? t(subtitle) : subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        {meta ? <AppText variant="bodyStrong" localize={false}>{translateMeta ? t(meta) : meta}</AppText> : null}
        {right}
      </View>
      {onPress && showChevron ? <Feather name="chevron-right" size={18} color={palette.textMuted} /> : null}
    </View>
  );

  if (!onPress) return <View testID={testID}>{body}</View>;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ? t(accessibilityLabel) : defaultAccessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {body}
    </Pressable>
  );
}

export function Divider() {
  const { palette } = useTheme();
  return <View style={{ height: 1, backgroundColor: palette.border }} />;
}
