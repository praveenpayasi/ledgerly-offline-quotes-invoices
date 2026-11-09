import { ComponentRef, forwardRef } from 'react';
import { TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './Text';
import { useI18n } from '../i18n/I18nProvider';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  suffix?: string;
  testID: string;
  multiline?: boolean;
}

/**
 * Labelled text input.
 *
 * The visible label is also the accessibility label, and the error is wired to
 * `accessibilityHint` so a screen reader announces *why* a field is rejected rather
 * than just that something is wrong.
 */
export const TextField = forwardRef<ComponentRef<typeof TextInput>, TextFieldProps>(function TextField(
  { label, error, hint, required, suffix, testID, multiline, ...rest },
  ref,
) {
  const { palette, radius, spacing, typography } = useTheme();
  const { t } = useI18n();
  const borderColor = error ? palette.danger : palette.border;

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label" tone="muted" nativeID={`${testID}-label`}>
        {t(label)}
        {required ? ' *' : ''}
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor,
          borderRadius: radius.md,
          paddingHorizontal: spacing.md,
        }}>
        <TextInput
          ref={ref}
          testID={testID}
          accessibilityLabel={t(label)}
          accessibilityHint={error ? t(error) : hint ? t(hint) : undefined}
          aria-labelledby={`${testID}-label`}
          placeholderTextColor={palette.textMuted}
          multiline={multiline}
          style={{
            flex: 1,
            color: palette.text,
            fontSize: typography.body.fontSize,
            lineHeight: typography.body.lineHeight,
            paddingVertical: multiline ? spacing.md : spacing.md,
            minHeight: multiline ? 96 : 46,
            textAlignVertical: multiline ? 'top' : 'center',
          }}
          {...rest}
          placeholder={typeof rest.placeholder === 'string' ? t(rest.placeholder) : rest.placeholder}
        />
        {suffix ? (
          <AppText variant="label" tone="muted" style={{ marginLeft: spacing.sm }}>
            {suffix}
          </AppText>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger" testID={`${testID}-error`}>
          {t(error)}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="muted">
          {t(hint)}
        </AppText>
      ) : null}
    </View>
  );
});
