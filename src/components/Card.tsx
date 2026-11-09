import { ReactNode } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export function Card({
  children,
  style,
  padded = true,
  tone = 'surface',
  testID,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  tone?: 'surface' | 'alt' | 'primary';
  testID?: string;
}) {
  const { palette, radius, spacing } = useTheme();
  const background = tone === 'primary' ? palette.primary : tone === 'alt' ? palette.surfaceAlt : palette.surface;
  return (
    <View
      testID={testID}
      style={[
        {
          backgroundColor: background,
          borderRadius: radius.lg,
          borderWidth: tone === 'primary' ? 0 : 1,
          borderColor: palette.border,
          padding: padded ? spacing.lg : 0,
          overflow: 'hidden',
        },
        style,
      ]}>
      {children}
    </View>
  );
}
