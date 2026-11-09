import { View } from 'react-native';
import { STATUS_LABELS } from '../domain/documents';
import { DisplayStatus } from '../domain/types';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

export function StatusPill({ status, testID }: { status: DisplayStatus; testID?: string }) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  const label = t(STATUS_LABELS[status]);
  const map: Record<DisplayStatus, { bg: string; fg: string }> = {
    draft: { bg: palette.neutralSoft, fg: palette.textMuted },
    issued: { bg: palette.primarySoft, fg: palette.primary },
    paid: { bg: palette.successSoft, fg: palette.success },
    overdue: { bg: palette.dangerSoft, fg: palette.danger },
    void: { bg: palette.neutralSoft, fg: palette.textMuted },
  };
  const tone = map[status];
  return (
    <View
      testID={testID}
      accessibilityLabel={t(`Status: ${STATUS_LABELS[status]}`)}
      style={{
        backgroundColor: tone.bg,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.sm + 2,
        paddingVertical: 3,
        alignSelf: 'flex-start',
      }}>
      <AppText variant="overline" style={{ color: tone.fg }}>
        {label.toUpperCase()}
      </AppText>
    </View>
  );
}
