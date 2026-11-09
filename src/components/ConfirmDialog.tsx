import { Modal, Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

/**
 * Explicit confirmation for destructive or irreversible actions (issue, void, delete,
 * reset, restore). Implemented with RN `Modal` rather than `Alert` so the same code and
 * the same test IDs work on web, where `Alert.alert` only supports a single button.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'primary',
  busy,
  onConfirm,
  onCancel,
  testID,
  children,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  testID: string;
  children?: React.ReactNode;
}) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Dismiss dialog')}
        onPress={onCancel}
        style={{ flex: 1, backgroundColor: palette.overlay, justifyContent: 'center', padding: spacing.lg }}>
        <Pressable
          accessible={false}
          onPress={() => undefined}
          testID={testID}
          style={{
            backgroundColor: palette.surface,
            borderRadius: radius.lg,
            padding: spacing.xl,
            gap: spacing.md,
            width: '100%',
            maxWidth: 460,
            alignSelf: 'center',
          }}>
          <AppText variant="title" accessibilityRole="header">
            {t(title)}
          </AppText>
          <AppText variant="body" tone="muted">
            {t(message)}
          </AppText>
          {children}
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
            <Button label={cancelLabel} variant="secondary" onPress={onCancel} testID={`${testID}-cancel`} full />
            <Button
              label={confirmLabel}
              variant={tone === 'danger' ? 'danger' : 'primary'}
              onPress={onConfirm}
              busy={busy}
              testID={`${testID}-confirm`}
              full
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
