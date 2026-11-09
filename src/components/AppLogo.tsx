import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

/**
 * The Ledgerly mark: an original typographic "L" built from plain views, so it
 * renders identically on Android, iOS and web with no image asset and no SVG runtime.
 * The ledger rule under the letter is the whole idea of the brand.
 */
export function AppLogo({ size = 40, tone = 'primary' }: { size?: number; tone?: 'primary' | 'inverse' }) {
  const { palette, radius } = useTheme();
  const bg = tone === 'primary' ? palette.primary : palette.surface;
  const fg = tone === 'primary' ? palette.primaryText : palette.primary;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Ledgerly"
      testID="app-logo"
      style={[
        styles.box,
        { width: size, height: size, borderRadius: Math.max(radius.sm, size * 0.28), backgroundColor: bg },
      ]}>
      <Text style={{ color: fg, fontSize: size * 0.52, lineHeight: size * 0.6, fontWeight: '700' }}>L</Text>
      <View style={{ width: size * 0.46, height: Math.max(1.5, size * 0.055), backgroundColor: fg, opacity: 0.85, marginTop: size * 0.03 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
