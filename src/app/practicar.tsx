import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeIn, PressScale, Shake } from '../components/Anim';
import { Header } from '../components/Header';
import Session from '../components/Session';
import TopicPicker from '../components/TopicPicker';
import { useApp } from '../lib/AppContext';
import type { Key } from '../lib/i18n';
import { modeStats, pickPractice } from '../lib/practice';
import { elev, type Palette } from '../lib/theme';
import type { Mode } from '../lib/types';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';

const MODES: { mode: Mode; key: Key; emoji: string; color: 'blue' | 'orange' | 'purple' | 'green' }[] = [
  { mode: 'w', key: 'mode_w', emoji: '📚', color: 'blue' },
  { mode: 'p', key: 'mode_p', emoji: '🔗', color: 'orange' },
  { mode: 'i', key: 'mode_i', emoji: '💬', color: 'purple' },
  { mode: 'mix', key: 'mode_mix', emoji: '🎲', color: 'green' },
];

const SIZES = [5, 10, 20]; // palabras por ronda

export default function Practicar() {
  const { state, day, settings } = useApp();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t, tt } = useT();
  const [playing, setPlaying] = useState<{ mode: Mode; ids: string[] } | null>(null);
  const [run, setRun] = useState(0);
  const [empty, setEmpty] = useState(false);
  // Valores por defecto preseleccionados (tema de los ajustes y 10 palabras); se pueden desmarcar
  const [topic, setTopic] = useState<string | null>(settings.topic);
  const [size, setSize] = useState<number | null>(10);
  const [missing, setMissing] = useState<{ topic: boolean; size: boolean }>({ topic: false, size: false });
  const [shake, setShake] = useState(0);

  const start = (mode: Mode) => {
    if (!topic || !size) {
      setMissing({ topic: !topic, size: !size });
      setShake((n) => n + 1);
      return;
    }
    const ids = pickPractice(state, mode, day, size, topic, settings.difficulty);
    if (!ids.length) return setEmpty(true);
    setEmpty(false);
    setPlaying({ mode, ids });
    setRun((r) => r + 1);
  };

  const again = () => {
    if (!playing || !topic || !size) return;
    const ids = pickPractice(state, playing.mode, day, size, topic, settings.difficulty);
    if (!ids.length) {
      setPlaying(null);
      setEmpty(true);
      return;
    }
    setPlaying({ mode: playing.mode, ids });
    setRun((r) => r + 1);
  };

  if (playing) {
    return <Session key={run} ids={playing.ids} onExit={() => setPlaying(null)} onAgain={again} />;
  }

  const warn =
    missing.topic && missing.size ? 'pr_missing_both' : missing.topic ? 'pr_missing_topic' : missing.size ? 'pr_missing_size' : null;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={s.scroll}
        bounces={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
      >
        <Header title={t('pr_title')} emoji="💪" />

        <Shake trigger={shake}>
          <Text style={[s.label, missing.topic && s.labelBad]}>{t('set_topic')}</Text>
          <TopicPicker
            value={topic}
            invalid={missing.topic}
            onChange={(next) => {
              setTopic(next);
              setMissing((m) => ({ ...m, topic: false }));
            }}
          />

          <Text style={[s.label, { marginTop: 8 }, missing.size && s.labelBad]}>{t('pr_size')}</Text>
          <View style={s.chips}>
            {SIZES.map((n) => (
              <Pressable
                key={n}
                onPress={() => {
                  setSize((cur) => (cur === n ? null : n));
                  setMissing((m) => ({ ...m, size: false }));
                }}
                style={[s.chip, size === n && s.chipOn, missing.size && size !== n && s.chipBad]}
              >
                <Text style={[s.chipText, size === n && s.chipTextOn]}>{n}</Text>
              </Pressable>
            ))}
          </View>
        </Shake>

        {warn ? (
          <FadeIn key={shake} style={s.warn}>
            <Text style={s.warnText}>⚠️ {t(warn)}</Text>
          </FadeIn>
        ) : null}
        {empty && !warn ? <Text style={s.msg}>{t('pr_empty')}</Text> : null}

        <View style={s.grid}>
          {MODES.map((m, i) => {
            const st = modeStats(state, m.mode, day, topic ?? 'all', settings.difficulty, size ?? 10);
            return (
              <FadeIn key={m.mode} delay={i * 70} style={s.cell}>
                <PressScale outerStyle={{ flex: 1 }} onPress={() => start(m.mode)} style={s.card}>
                  <View style={[s.iconBox, { backgroundColor: c[m.color] + '26' }]}>
                    <Text style={s.emoji}>{m.emoji}</Text>
                  </View>
                  <Text style={s.cardTitle} numberOfLines={1}>
                    {t(m.key)}
                  </Text>
                  <Text style={s.cardInfo} numberOfLines={3}>
                    {tt('pr_info', { due: st.due, fresh: st.fresh })}
                  </Text>
                </PressScale>
              </FadeIn>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    scroll: { flexGrow: 1, padding: 20, paddingBottom: 14 },
    label: { fontSize: 12, fontWeight: '800', color: c.gray, textTransform: 'uppercase', letterSpacing: 0.8 },
    labelBad: { color: c.badText },
    chips: { flexDirection: 'row', gap: 10, marginTop: 6 },
    chip: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 10,
      borderRadius: 14,
      backgroundColor: c.card,
      borderWidth: 1.5,
      borderColor: c.border,
      ...elev(c, 1),
    },
    chipOn: { borderColor: c.blue, backgroundColor: c.blueLight },
    chipBad: { borderColor: c.red },
    chipText: { fontSize: 17, fontWeight: '800', color: c.muted },
    chipTextOn: { color: c.blueDark },
    warn: { backgroundColor: c.redLight, borderRadius: 14, padding: 12, marginTop: 12 },
    warnText: { color: c.badText, fontWeight: '800', fontSize: 14 },
    msg: { backgroundColor: c.bgSoft, borderRadius: 14, padding: 12, color: c.text, fontWeight: '600', marginTop: 12 },
    grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'stretch', gap: 12, marginTop: 14 },
    cell: { width: '47.5%', flexGrow: 1, minHeight: 130 },
    card: {
      flex: 1,
      justifyContent: 'center',
      gap: 6,
      backgroundColor: c.card,
      borderRadius: 22,
      padding: 16,
      ...elev(c, 1),
    },
    iconBox: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
    emoji: { fontSize: 26 },
    cardTitle: { fontSize: 18, fontWeight: '800', color: c.text },
    cardInfo: { fontSize: 12.5, color: c.gray, fontWeight: '600' },
  });
