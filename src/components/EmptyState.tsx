import { Feather } from '@expo/vector-icons';
import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

export function EmptyState({
  icon = 'inbox',
  title,
  message,
  actionLabel,
  onAction,
  testID,
}: {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  testID: string;
}) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  return (
    <View
      testID={testID}
      style={{
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.xxl,
        paddingHorizontal: spacing.lg,
      }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: radius.lg,
          backgroundColor: palette.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Feather name={icon} size={22} color={palette.textMuted} />
      </View>
      <AppText variant="heading" style={{ textAlign: 'center' }}>
        {t(title)}
      </AppText>
      <AppText variant="body" tone="muted" style={{ textAlign: 'center', maxWidth: 360 }}>
        {t(message)}
      </AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} testID={`${testID}-action`} style={{ marginTop: spacing.sm }} />
      ) : null}
    </View>
  );
}
