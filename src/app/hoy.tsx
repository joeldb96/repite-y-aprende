import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeIn, Pop } from '../components/Anim';
import { Button } from '../components/Button';
import { Header } from '../components/Header';
import Session from '../components/Session';
import TopicPicker from '../components/TopicPicker';
import { useApp } from '../lib/AppContext';
import { cefr } from '../lib/difficulty';
import { currentStreak, levelInfo } from '../lib/gamify';
import { elev, type Palette } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';

export default function Home() {
  const { state, day, settings } = useApp();
  const router = useRouter();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t, tt } = useT();
  const [playing, setPlaying] = useState(false);

  const daily = state.daily;
  if (!daily) return null;

  const pending = daily.ids.filter((id) => !daily.done.includes(id));
  const doneCount = daily.ids.length - pending.length;
  const finished = pending.length === 0;
  const streak = currentStreak(state, day);
  const lv = levelInfo(state.xp);

  if (playing) return <Session ids={pending} onExit={() => setPlaying(false)} />;

  const stat = (emoji: string, value: string | number, label: string, delay: number) => (
    <FadeIn delay={delay} style={s.chip} key={label}>
      <Text style={s.chipEmoji}>{emoji}</Text>
      <View style={{ flexShrink: 1, alignItems: 'center' }}>
        <Text style={s.chipValue}>{value}</Text>
        <Text style={s.chipLabel} numberOfLines={2}>
          {label}
        </Text>
      </View>
    </FadeIn>
  );

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={s.scroll}
        bounces={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
      >
        <Header title="Repite y Aprende" subtitle={t('home_sub')} titleColor={c.blueDark} emoji="📖" />

        <View style={s.chips}>
          {stat('🔥', streak, tt('st_streak'), 0)}
          {stat('⭐', state.xp, 'XP', 70)}
          {stat('🏅', lv.level, tt('st_level'), 140)}
        </View>

        <TopicPicker />

        <FadeIn delay={200} style={s.cardWrap}>
          <View style={s.card}>
            <View style={s.levelTag}>
              <Text style={s.levelTagText}>
                {settings.difficulty} · {cefr(settings.difficulty)}
              </Text>
            </View>
            <Pop delay={250}>
              <Text style={s.cardEmoji}>{finished ? '🎉' : '✨'}</Text>
            </Pop>
            <Text style={s.cardTitle}>{t(finished ? 'home_done_title' : 'home_title')}</Text>
            <Text style={s.count}>
              {finished ? t('home_count', { done: daily.ids.length, total: daily.ids.length }) : t('home_count', { done: doneCount, total: daily.ids.length })}
            </Text>

            <View style={s.dots}>
              {daily.ids.map((id) => (
                <View key={id} style={[s.dot, daily.done.includes(id) && s.dotDone]} />
              ))}
            </View>

            <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
              {finished ? (
                <Button label={t('btn_keep')} onPress={() => router.navigate('/practicar')} />
              ) : (
                <Button label={t(doneCount > 0 ? 'btn_continue' : 'btn_start')} onPress={() => setPlaying(true)} />
              )}
            </View>
          </View>
        </FadeIn>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    scroll: { flexGrow: 1, padding: 20, paddingBottom: 16 },
    chips: { flexDirection: 'row', gap: 10, marginBottom: 8 },
    chip: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderRadius: 16,
      backgroundColor: c.card,
      paddingVertical: 10,
      paddingHorizontal: 8,
      ...elev(c, 1),
    },
    chipEmoji: { fontSize: 22 },
    chipValue: { fontSize: 17, fontWeight: '800', color: c.text },
    chipLabel: { textAlign: 'center', fontSize: 10, fontWeight: '700', color: c.gray },
    cardWrap: { flex: 1, marginTop: 10, marginBottom: 4 },
    card: {
      flex: 1,
      backgroundColor: c.card,
      borderRadius: 28,
      padding: 24,
      gap: 10,
      alignItems: 'center',
      justifyContent: 'center',
      ...elev(c, 2),
    },
    levelTag: {
      position: 'absolute',
      top: 14,
      right: 14,
      backgroundColor: c.blueLight,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    levelTagText: { fontSize: 12, fontWeight: '800', color: c.blueDark },
    cardEmoji: { fontSize: 64 },
    cardTitle: { fontSize: 24, fontWeight: '800', color: c.text, textAlign: 'center', letterSpacing: -0.3 },
    dots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 4 },
    dot: { width: 16, height: 16, borderRadius: 8, backgroundColor: c.border },
    dotDone: { backgroundColor: c.green },
    count: { color: c.gray, fontWeight: '700', fontSize: 15 },
  });
