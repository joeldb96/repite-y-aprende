import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeIn, PressScale } from '../components/Anim';
import { Header } from '../components/Header';
import { useApp } from '../lib/AppContext';
import { elev, type Palette } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';

/** Pantalla de aterrizaje: tres accesos (hoy, práctica libre, progreso) y el tutorial. */
export default function Menu() {
  const { dailyDone, openTutorial } = useApp();
  const router = useRouter();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t, tt } = useT();

  const card = (emoji: string, title: string, sub: string, onPress: () => void, delay: number, accent?: boolean) => (
    <FadeIn delay={delay} key={title}>
      <PressScale onPress={onPress} style={[s.card, accent && s.cardAccent]}>
        <Text style={s.emoji}>{emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[s.title, accent && s.titleAccent]}>{tt(title as any)}</Text>
          <Text style={[s.sub, accent && s.subAccent]}>{sub}</Text>
        </View>
        <Text style={[s.arrow, accent && s.titleAccent]}>›</Text>
      </PressScale>
    </FadeIn>
  );

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Header title="Repite y Aprende" subtitle={t('menu_sub')} titleColor={c.blueDark} emoji="📖" />
        <View style={{ gap: 14, marginTop: 12 }}>
          {card('✨', 'menu_today', dailyDone ? t('menu_today_done') : t('menu_today_sub'), () => router.navigate('/hoy' as any), 0, !dailyDone)}
          {card('💪', 'menu_free', t('menu_free_sub'), () => router.navigate('/practicar'), 70)}
          {card('📊', 'menu_progress', t('menu_progress_sub'), () => router.navigate('/progreso'), 140)}
          {card('📖', 'menu_tutorial', t('menu_tutorial_sub'), openTutorial, 210)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    scroll: { flexGrow: 1, padding: 20 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: c.card,
      borderRadius: 24,
      padding: 20,
      minHeight: 96,
      ...elev(c, 2),
    },
    cardAccent: { backgroundColor: c.blue },
    emoji: { fontSize: 38 },
    title: { fontSize: 20, fontWeight: '800', color: c.text },
    titleAccent: { color: '#fff' },
    sub: { fontSize: 13, fontWeight: '600', color: c.gray, marginTop: 3 },
    subAccent: { color: '#fff', opacity: 0.9 },
    arrow: { fontSize: 32, fontWeight: '800', color: c.gray },
  });
