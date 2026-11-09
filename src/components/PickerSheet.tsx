import { Feather } from '@expo/vector-icons';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { EmptyState } from './EmptyState';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

export interface PickerOption {
  value: string;
  label: string;
  description?: string;
}

/** Bottom-sheet style single select used for clients and catalog items. */
export function PickerSheet({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
  emptyTitle,
  emptyMessage,
  testID,
}: {
  visible: boolean;
  title: string;
  options: PickerOption[];
  selected?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
  emptyTitle: string;
  emptyMessage: string;
  testID: string;
}) {
  const { palette, radius, spacing } = useTheme();
  const { t } = useI18n();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Close picker')}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: palette.overlay, justifyContent: 'flex-end' }}>
        <Pressable
          accessible={false}
          onPress={() => undefined}
          testID={testID}
          style={{
            backgroundColor: palette.surface,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xl,
            maxHeight: '75%',
            width: '100%',
            maxWidth: 640,
            alignSelf: 'center',
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: spacing.lg,
              paddingBottom: spacing.md,
            }}>
            <AppText variant="heading" accessibilityRole="header">
              {title}
            </AppText>
            <Pressable testID={`${testID}-close`} accessibilityRole="button" accessibilityLabel={t('Close')} onPress={onClose} hitSlop={10}>
              <Feather name="x" size={20} color={palette.textMuted} />
            </Pressable>
          </View>
          {options.length === 0 ? (
            <EmptyState icon="users" title={emptyTitle} message={emptyMessage} testID={`${testID}-empty`} />
          ) : (
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: palette.border, marginHorizontal: spacing.lg }} />}
              renderItem={({ item }) => {
                const active = item.value === selected;
                return (
                  <Pressable
                    testID={`${testID}-option-${item.value}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active, checked: active }}
                    accessibilityLabel={item.description ? `${t(item.label)}, ${t(item.description)}` : t(item.label)}
                    onPress={() => onSelect(item.value)}
                    style={({ pressed }) => ({
                      paddingHorizontal: spacing.lg,
                      paddingVertical: spacing.md,
                      minHeight: 56,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.md,
                      backgroundColor: pressed ? palette.surfaceAlt : 'transparent',
                    })}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <AppText variant="bodyStrong" localize={false}>{item.label}</AppText>
                      {item.description ? (
                        <AppText variant="caption" tone="muted" localize={false}>
                          {item.description}
                        </AppText>
                      ) : null}
                    </View>
                    {active ? <Feather name="check" size={18} color={palette.primary} /> : null}
                  </Pressable>
                );
              }}
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
