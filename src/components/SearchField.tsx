import { Feather } from '@expo/vector-icons';
import { Pressable, TextInput, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useI18n } from '../i18n/I18nProvider';

export function SearchField({
  value,
  onChange,
  placeholder,
  testID,
  label,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  testID: string;
  label: string;
}) {
  const { palette, radius, spacing, typography } = useTheme();
  const { t } = useI18n();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.border,
        borderRadius: radius.md,
        paddingHorizontal: spacing.md,
        minHeight: 46,
      }}>
      <Feather name="search" size={16} color={palette.textMuted} />
      <TextInput
        testID={testID}
        accessibilityLabel={t(label)}
        value={value}
        onChangeText={onChange}
        placeholder={t(placeholder)}
        placeholderTextColor={palette.textMuted}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={{ flex: 1, color: palette.text, fontSize: typography.body.fontSize, paddingVertical: spacing.sm }}
      />
      {value ? (
        <Pressable
          testID={`${testID}-clear`}
          accessibilityRole="button"
          accessibilityLabel={t('Clear search')}
          onPress={() => onChange('')}
          hitSlop={10}>
          <Feather name="x-circle" size={16} color={palette.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}
