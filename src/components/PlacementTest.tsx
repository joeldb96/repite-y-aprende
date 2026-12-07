import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../lib/AppContext';
import { cefr } from '../lib/difficulty';
import { buzz } from '../lib/haptics';
import { buildPlacement, estimateLevel, type PlacementQ } from '../lib/placement';
import { elev, type Palette } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';
import { FadeIn, GrowBar, Pop } from './Anim';
import { Button } from './Button';

/** Prueba de nivel: preguntas de elección múltiple con dificultad creciente. */
export default function PlacementTest() {
  const { testOpen, closeTest } = useApp();
  return (
    <Modal visible={testOpen} animationType="slide" onRequestClose={closeTest} statusBarTranslucent>
      <SafeAreaProvider>{testOpen ? <Body onClose={closeTest} /> : null}</SafeAreaProvider>
    </Modal>
  );
}

type Answer = { level: number; options: number; ok: boolean };

function Body({ onClose }: { onClose: () => void }) {
  const { settings, setSettings } = useApp();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t } = useT();

  const [attempt, setAttempt] = useState(0);
  const [started, setStarted] = useState(false);
  const questions = useMemo<PlacementQ[]>(() => buildPlacement(), [attempt]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [applied, setApplied] = useState(false);

  const total = questions.length;
  const q = questions[idx];
  const finished = started && idx >= total;

  const restart = () => {
    setAttempt((a) => a + 1);
    setIdx(0);
    setPicked(null);
    setAnswers([]);
    setApplied(false);
    setStarted(true);
  };

  const choose = (id: string) => {
    if (picked || !q) return;
    const ok = id === q.id;
    buzz(ok ? 'ok' : 'bad', settings.vibration);
    setPicked(id);
    setAnswers((a) => [...a, { level: q.level, options: q.options.length, ok }]);
    setTimeout(() => {
      setIdx((i) => i + 1);
      setPicked(null);
    }, 650);
  };

  const top = (
    <View style={s.top}>
      <Text style={s.title}>🎯 {t('pt_title')}</Text>
      <Pressable onPress={onClose} hitSlop={12} style={s.closeBtn}>
        <Text style={s.close}>✕</Text>
      </Pressable>
    </View>
  );

  // ---------- Introducción ----------
  if (!started) {
    return (
      <SafeAreaView style={s.root}>
        {top}
        <View style={s.center}>
          <Pop>
            <Text style={s.bigEmoji}>🧭</Text>
          </Pop>
          <FadeIn delay={120}>
            <Text style={s.intro}>{t(total ? 'pt_intro' : 'pt_few')}</Text>
            <Text style={s.current}>
              {t('pt_current', { n: settings.difficulty, cefr: cefr(settings.difficulty) })}
            </Text>
          </FadeIn>
        </View>
        {total >= 6 ? <Button label={t('pt_start')} onPress={restart} /> : null}
      </SafeAreaView>
    );
  }

  // ---------- Resultado ----------
  if (finished) {
    const est = estimateLevel(answers);
    const hits = answers.filter((a) => a.ok).length;
    return (
      <SafeAreaView style={s.root}>
        {top}
        <View style={s.center}>
          <Text style={s.resultLabel}>{t('pt_result')}</Text>
          <Pop delay={100}>
            <View style={s.levelBubble}>
              <Text style={s.levelNum}>{est}</Text>
            </View>
          </Pop>
          <FadeIn delay={300}>
            <Text style={s.cefr}>CEFR {cefr(est)}</Text>
            <Text style={s.current}>{t('pt_score', { hits, total: answers.length })}</Text>
          </FadeIn>
          <View style={s.scale}>
            {Array.from({ length: 10 }, (_, i) => (
              <View key={i} style={[s.scaleDot, i + 1 <= est && { backgroundColor: c.blue }]} />
            ))}
          </View>
        </View>
        <View style={{ gap: 10 }}>
          {applied || settings.difficulty === est ? (
            <Button label={t('pt_applied')} onPress={onClose} color={c.green} />
          ) : (
            <Button
              label={t('pt_apply')}
              onPress={() => {
                setSettings({ difficulty: est });
                setApplied(true);
              }}
            />
          )}
          <Button label={t('pt_retry')} onPress={restart} outline small />
          <Button label={t('close')} onPress={onClose} outline small />
        </View>
      </SafeAreaView>
    );
  }

  // ---------- Pregunta ----------
  return (
    <SafeAreaView style={s.root}>
      {top}
      <Text style={s.counter}>{t('pt_q', { n: idx + 1, total })}</Text>
      <GrowBar pct={idx / total} color={c.blue} track={c.border} height={8} />
      <FadeIn key={idx} style={s.qWrap}>
        <Text style={s.ask}>{t('pt_ask')}</Text>
        <View style={s.defCard}>
          <Text style={s.def}>{q.def}</Text>
        </View>
        <View style={{ gap: 10 }}>
          {q.options.map((o) => {
            const isRight = o.id === q.id;
            const st = !picked ? 'idle' : isRight ? 'good' : picked === o.id ? 'bad' : 'idle';
            return (
              <Pressable
                key={o.id}
                disabled={!!picked}
                onPress={() => choose(o.id)}
                style={[s.option, st === 'good' && s.optGood, st === 'bad' && s.optBad]}
              >
                <Text style={s.optionText}>{o.en}</Text>
              </Pressable>
            );
          })}
        </View>
      </FadeIn>
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 20, paddingBottom: 16 },
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
    title: { fontSize: 24, fontWeight: '800', color: c.text, letterSpacing: -0.3 },
    closeBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', ...elev(c, 1) },
    close: { fontSize: 16, color: c.muted, fontWeight: '800' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
    bigEmoji: { fontSize: 76 },
    intro: { fontSize: 17, color: c.muted, fontWeight: '600', textAlign: 'center', lineHeight: 25, paddingHorizontal: 8 },
    current: { fontSize: 14, color: c.gray, fontWeight: '700', textAlign: 'center', marginTop: 10 },
    resultLabel: { fontSize: 14, fontWeight: '800', color: c.gray, textTransform: 'uppercase', letterSpacing: 1 },
    levelBubble: {
      width: 132,
      height: 132,
      borderRadius: 66,
      backgroundColor: c.blue,
      alignItems: 'center',
      justifyContent: 'center',
      ...elev(c, 2),
      shadowColor: c.blue,
    },
    levelNum: { fontSize: 60, fontWeight: '800', color: '#fff' },
    cefr: { fontSize: 26, fontWeight: '800', color: c.text, textAlign: 'center', marginTop: 6 },
    scale: { flexDirection: 'row', gap: 6, marginTop: 14 },
    scaleDot: { width: 22, height: 8, borderRadius: 4, backgroundColor: c.border },
    counter: { fontSize: 13, fontWeight: '800', color: c.gray, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 },
    qWrap: { flex: 1, gap: 14, marginTop: 20 },
    ask: { fontSize: 15, color: c.gray, fontWeight: '700' },
    defCard: { backgroundColor: c.card, borderRadius: 20, padding: 20, ...elev(c, 1) },
    def: { fontSize: 20, lineHeight: 29, fontWeight: '700', color: c.text },
    option: { backgroundColor: c.card, borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: c.border, ...elev(c, 1) },
    optionText: { fontSize: 18, fontWeight: '700', color: c.text },
    optGood: { borderColor: c.green, backgroundColor: c.greenLight },
    optBad: { borderColor: c.red, backgroundColor: c.redLight },
  });
