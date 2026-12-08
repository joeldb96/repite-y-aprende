import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import PlacementTest from '../components/PlacementTest';
import Tutorial from '../components/Tutorial';
import SettingsModal from '../components/SettingsModal';
import { AppProvider, useApp } from '../lib/AppContext';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';

/** Icono de pestaña: el emoji va sobre una "píldora" que se marca en la pestaña activa. */
const icon = (emoji: string, active: string, off: string) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return (
      <View style={[s.pill, focused && { backgroundColor: active }, !focused && { backgroundColor: off }]}>
        <Text style={{ fontSize: 21, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>
      </View>
    );
  };

function TabsInner() {
  const { inSession } = useApp();
  const c = useColors();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  return (
    <>
      <StatusBar style={c.isDark ? 'light' : 'dark'} />
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: c.bg },
          tabBarActiveTintColor: c.blueDark,
          tabBarInactiveTintColor: c.gray,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '800', marginTop: 2 },
          tabBarStyle: inSession
            ? { display: 'none' }
            : {
                backgroundColor: c.card,
                borderTopWidth: 0,
                height: 66 + insets.bottom,
                paddingTop: 6,
                paddingBottom: insets.bottom + 6,
                shadowColor: c.shadow,
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: c.isDark ? 0.4 : 0.08,
                shadowRadius: 12,
                elevation: 12,
              },
        }}
      >
        <Tabs.Screen name="index" options={{ title: t('tab_menu'), tabBarIcon: icon('🏠', c.blueLight, 'transparent') }} />
        <Tabs.Screen name="hoy" options={{ title: t('tab_today'), tabBarIcon: icon('✨', c.blueLight, 'transparent') }} />
        <Tabs.Screen name="practicar" options={{ title: t('tab_practice'), tabBarIcon: icon('💪', c.blueLight, 'transparent') }} />
        <Tabs.Screen name="progreso" options={{ title: t('tab_progress'), tabBarIcon: icon('📊', c.blueLight, 'transparent') }} />
      </Tabs>
      <SettingsModal />
      <PlacementTest />
      <Tutorial />
    </>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <TabsInner />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  pill: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
