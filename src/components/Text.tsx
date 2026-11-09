import { Text as RNText, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'label' | 'caption' | 'overline';
type Tone = 'default' | 'muted' | 'primary' | 'accent' | 'danger' | 'success' | 'inverse';

export interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
  /** Disable only for user-authored/business data, which must never be translated. */
  localize?: boolean;
}

/** One typed text primitive so every screen pulls from the same type scale. */
export function AppText({ variant = 'body', tone = 'default', localize = true, style, children, ...rest }: AppTextProps) {
  const { palette, typography } = useTheme();
  const { language, node } = useI18n();
  const colors: Record<Tone, string> = {
    default: palette.text,
    muted: palette.textMuted,
    primary: palette.primary,
    accent: palette.accent,
    danger: palette.danger,
    success: palette.success,
    inverse: palette.textInverse,
  };
  return (
    <RNText
      {...rest}
      style={[
        typography[variant] as TextStyle,
        { color: colors[tone] },
        language === 'hi' && variant === 'overline' ? { letterSpacing: 0 } : null,
        style,
      ]}>
      {localize ? node(children) : children}
    </RNText>
  );
}
