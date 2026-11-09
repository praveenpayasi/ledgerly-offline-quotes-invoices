import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

type Tone = 'info' | 'success' | 'warning' | 'danger';

const ICONS: Record<Tone, keyof typeof Feather.glyphMap> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  danger: 'alert-octagon',
};

/** Inline, non-blocking feedback. Used for save failures, import results and sample-data notices. */
export function Banner({
  tone = 'info',
  title,
  message,
  onDismiss,
  action,
  testID,
}: {
  tone?: Tone;
  title: string;
  message?: string;
  onDismiss?: () => void;
  action?: { label: string; onPress: () => void; testID: string };
  testID: string;
}) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  const localizedTitle = t(title);
  const localizedMessage = message ? t(message) : undefined;
  const map = {
    info: { bg: palette.primarySoft, fg: palette.primary },
    success: { bg: palette.successSoft, fg: palette.success },
    warning: { bg: palette.warningSoft, fg: palette.warning },
    danger: { bg: palette.dangerSoft, fg: palette.danger },
  }[tone];

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      accessibilityLabel={localizedMessage ? `${localizedTitle}. ${localizedMessage}` : localizedTitle}
      style={{
        backgroundColor: map.bg,
        borderRadius: radius.md,
        padding: spacing.md,
        flexDirection: 'row',
        gap: spacing.md,
        alignItems: 'flex-start',
      }}>
      <Feather name={ICONS[tone]} size={18} color={map.fg} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyStrong" style={{ color: map.fg }}>
          {localizedTitle}
        </AppText>
        {message ? (
          <AppText variant="caption" style={{ color: map.fg, opacity: 0.9 }}>
            {localizedMessage}
          </AppText>
        ) : null}
        {action ? (
          <Pressable
            testID={action.testID}
            accessibilityRole="button"
            accessibilityLabel={t(action.label)}
            onPress={action.onPress}
            style={{ paddingVertical: spacing.xs, alignSelf: 'flex-start' }}>
            <AppText variant="label" style={{ color: map.fg, textDecorationLine: 'underline' }}>
              {t(action.label)}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable
          testID={`${testID}-dismiss`}
          accessibilityRole="button"
          accessibilityLabel={t('Dismiss message')}
          onPress={onDismiss}
          hitSlop={10}>
          <Feather name="x" size={16} color={map.fg} />
        </Pressable>
      ) : null}
    </View>
  );
}
