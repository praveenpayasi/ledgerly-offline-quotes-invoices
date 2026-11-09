import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Loading } from '../components/Loading';
import { StoreProvider, useStore } from '../data/store';
import { DataErrorScreen } from '../screens/DataErrorScreen';
import { I18nProvider, useI18n } from '../i18n/I18nProvider';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';

/**
 * Root layout.
 *
 * Provider order matters: SafeAreaProvider -> StoreProvider -> ThemeProvider.
 * The theme is persisted *inside* the store, so the theme provider has to read from
 * it, and the safe-area provider has to wrap everything that measures insets.
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ThemedApp />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function ThemedApp() {
  const { data } = useStore();
  return (
    <I18nProvider language={data.language}>
      <ThemeProvider mode={data.theme}>
        <AppShell />
      </ThemeProvider>
    </I18nProvider>
  );
}

function AppShell(): ReactNode {
  const store = useStore();
  const { palette, isDark } = useTheme();
  const { t } = useI18n();

  const header = {
    headerStyle: { backgroundColor: palette.surface },
    headerTintColor: palette.primary,
    headerTitleStyle: { color: palette.text },
    contentStyle: { backgroundColor: palette.canvas },
  };

  if (store.status === 'loading') {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Loading />
      </>
    );
  }

  if (store.status === 'blocked') {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <DataErrorScreen />
      </>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={header}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="document/edit" options={{ title: t('Document'), presentation: 'card' }} />
        <Stack.Screen name="document/[id]" options={{ title: t('Document') }} />
        <Stack.Screen name="client/[id]" options={{ title: t('Client') }} />
        <Stack.Screen name="catalog/index" options={{ title: t('Service catalog') }} />
        <Stack.Screen name="catalog/[id]" options={{ title: t('Catalog item') }} />
        <Stack.Screen name="backup" options={{ title: t('Backup and restore') }} />
        <Stack.Screen name="+not-found" options={{ title: t('Not found') }} />
      </Stack>
    </>
  );
}
