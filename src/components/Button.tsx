import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Feather.glyphMap;
  disabled?: boolean;
  busy?: boolean;
  full?: boolean;
  labelLines?: 1 | 2;
  testID: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * The single button primitive.
 *
 * `busy` is distinct from `disabled` on purpose: a busy button keeps its label (so
 * the user still knows what they tapped) and blocks re-entry, which is the first line
 * of defence against double-tap duplicate saves.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled,
  busy,
  full,
  labelLines = 1,
  testID,
  accessibilityHint,
  style,
}: ButtonProps) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  const localizedLabel = t(label);
  const inactive = Boolean(disabled || busy);

  const tones: Record<Variant, { bg: string; fg: string; border: string }> = {
    primary: { bg: palette.primary, fg: palette.primaryText, border: palette.primary },
    secondary: { bg: palette.surface, fg: palette.text, border: palette.borderStrong },
    ghost: { bg: 'transparent', fg: palette.primary, border: 'transparent' },
    danger: { bg: palette.dangerSoft, fg: palette.danger, border: palette.dangerSoft },
    accent: { bg: palette.accentSoft, fg: palette.warning, border: palette.accentSoft },
  };
  const heights: Record<Size, number> = { sm: 36, md: 46, lg: 54 };
  const tone = tones[variant];

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={localizedLabel}
      accessibilityHint={accessibilityHint ? t(accessibilityHint) : undefined}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: heights[size],
          paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
          borderRadius: radius.md,
          backgroundColor: tone.bg,
          borderWidth: 1,
          borderColor: tone.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          opacity: inactive ? 0.5 : pressed ? 0.82 : 1,
          alignSelf: full ? 'stretch' : 'flex-start',
          flexGrow: full ? 1 : 0,
          flexShrink: full ? 1 : 0,
          flexBasis: full ? 0 : 'auto',
          minWidth: full ? 0 : undefined,
        },
        style,
      ]}>
      {busy ? (
        <ActivityIndicator size="small" color={tone.fg} />
      ) : icon ? (
        <Feather name={icon} size={size === 'sm' ? 15 : 17} color={tone.fg} />
      ) : null}
      <View style={full ? { flex: 1, minWidth: 0 } : undefined}>
        <AppText
          variant={size === 'sm' ? 'label' : 'bodyStrong'}
          style={{ color: tone.fg, textAlign: 'center' }}
          numberOfLines={labelLines}>
          {localizedLabel}
        </AppText>
      </View>
    </Pressable>
  );
}
