import { ActivityIndicator, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

export function Loading({ label = 'Loading your books...', testID = 'loading' }: { label?: string; testID?: string }) {
  const { palette, spacing } = useTheme();
  const { t } = useI18n();
  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={t(label)}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, backgroundColor: palette.canvas }}>
      <ActivityIndicator color={palette.primary} />
      <AppText variant="caption" tone="muted">
        {t(label)}
      </AppText>
    </View>
  );
}
