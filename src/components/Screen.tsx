import { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CONTENT_MAX_WIDTH } from '../theme/tokens';
import { useTheme } from '../theme/ThemeProvider';

/**
 * Page shell: safe-area aware, keyboard aware, and width-capped on large screens.
 *
 * `KeyboardAvoidingView` uses `padding` on iOS and `height` on Android because the two
 * platforms report the keyboard differently; on web it is a no-op wrapper.
 */
export function Screen({
  children,
  scroll = true,
  footer,
  contentStyle,
  testID,
}: {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { palette, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const inner = (
    <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', flex: scroll ? 0 : 1 }}>
      {children}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: palette.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
      {scroll ? (
        <ScrollView
          testID={testID}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          contentContainerStyle={[
            {
              padding: spacing.lg,
              paddingBottom: spacing.xxxl + insets.bottom,
              gap: spacing.lg,
            },
            contentStyle,
          ]}
          style={{ flex: 1 }}>
          {inner}
        </ScrollView>
      ) : (
        <View testID={testID} style={[{ flex: 1, padding: spacing.lg }, contentStyle]}>
          {inner}
        </View>
      )}
      {footer ? (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: palette.border,
            backgroundColor: palette.surface,
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.md,
            paddingBottom: spacing.md + insets.bottom,
          }}>
          <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' }}>{footer}</View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
