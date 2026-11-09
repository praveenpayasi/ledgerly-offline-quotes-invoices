import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { useI18n } from '../../i18n/I18nProvider';

/** Bottom tabs: Overview, Documents, Clients, Settings. */
export default function TabsLayout() {
  const { palette } = useTheme();
  const { t } = useI18n();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: palette.canvas }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: palette.primary,
          tabBarInactiveTintColor: palette.textMuted,
          tabBarStyle: { backgroundColor: palette.surface, borderTopColor: palette.border },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          sceneStyle: { backgroundColor: palette.canvas },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: t('Overview'),
            tabBarButtonTestID: 'tab-overview',
            tabBarIcon: ({ color, size }) => <Feather name="bar-chart-2" size={size} color={color as string} />,
          }}
        />
        <Tabs.Screen
          name="documents"
          options={{
            title: t('Documents'),
            tabBarButtonTestID: 'tab-documents',
            tabBarIcon: ({ color, size }) => <Feather name="file-text" size={size} color={color as string} />,
          }}
        />
        <Tabs.Screen
          name="clients"
          options={{
            title: t('Clients'),
            tabBarButtonTestID: 'tab-clients',
            tabBarIcon: ({ color, size }) => <Feather name="users" size={size} color={color as string} />,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: t('Settings'),
            tabBarButtonTestID: 'tab-settings',
            tabBarIcon: ({ color, size }) => <Feather name="settings" size={size} color={color as string} />,
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
}
