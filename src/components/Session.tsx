import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../lib/AppContext';
import { aliasOf, buildExercises, check, promptOf, type Direction } from '../lib/exercises';
import { addXp, answerXp, completeDailyIfDone, currentStreak, XP_TYPED } from '../lib/gamify';
import { hideWord, unhideWord } from '../lib/hidden';
import { KIND_KEY } from '../lib/i18n';
import { speak } from '../lib/speak';
import { grade, gradeWord, STEPS } from '../lib/srs';
import { elev, kindColor, type Palette } from '../lib/theme';
import type { AppState, Progress } from '../lib/types';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';
import { ITEMS_BY_ID } from '../lib/words';
import { Confetti, CountUp, FadeIn, GrowBar, Pop } from './Anim';
import { Button } from './Button';
import MatchRound from './MatchRound';
import { buzz } from '../lib/haptics';

type Props = {
  ids: string[];            // palabras de la sesión
  onExit: () => void;       // salir (la X o el final)
  onAgain?: () => void;     // "otra ronda" (solo práctica libre)
};

type Result = {
  ok: boolean;
  note?: 'spelling' | 'form';
  picked?: string;
  days: number;
  typed: string;
  prev?: Progress;   // progreso de la palabra antes de responder (para poder corregir un fallo injusto)
  fixed: boolean;    // el usuario marcó su respuesta como válida
};

const ASK_KEY = {
  'es-en': 'ask_es_en',
  'en-es': 'ask_en_es',
  'def-en': 'ask_def_en',
  cloze: 'ask_cloze',
} as const;

export default function Session({ ids, onExit, onAgain }: Props) {
  const { state, day, update, setInSession, settings } = useApp();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t, tt } = useT();
  const kc = kindColor(c);

  const [list] = useState(() => buildExercises(ids, state)); // fijo durante toda la sesión
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [hits, setHits] = useState(0);
  const [xpGain, setXpGain] = useState(0);
  const [dailyCompleted, setDailyCompleted] = useState(false);
  const [phase, setPhase] = useState<'ex' | 'match'>('ex');

  // Oculta las tabs mientras dura la sesión
  useEffect(() => {
    setInSession(true);
    return () => setInSession(false);
  }, [setInSession]);

  const total = list.length;
  const ex = list[idx];
  const item = ex ? ITEMS_BY_ID[ex.id] : undefined;
  const pct = total ? ((idx + (result ? 1 : 0)) / total) * 100 : 100;
  const isHidden = ex ? (state.hidden ?? []).includes(ex.id) : false;
  const wantsEnglish = (dir: Direction) => dir !== 'en-es';

  const submit = (picked?: string) => {
    if (!ex || !item || result) return;
    let ok: boolean;
    let note: Result['note'];
    if (ex.format === 'choice') {
      ok = picked === ex.id;
    } else {
      if (!input.trim()) return;
      const r = check(item, ex.dir, input, state.aliases?.[ex.id] ?? []);
      ok = r.ok;
      note = r.note;
    }
    buzz(ok ? 'ok' : 'bad', settings.vibration);
    const prev = state.progress[ex.id];
    const gain = answerXp(ok, ex.format);
    let next: AppState = addXp(gradeWord(state, ex.id, ok, day), gain);
    const done = completeDailyIfDone(next, day);
    next = done.state;

    setResult({ ok, note, picked, days: STEPS[next.progress[ex.id].box], typed: input, prev, fixed: false });
    setXpGain((x) => x + gain + done.bonus);
    if (done.completed) setDailyCompleted(true);
    if (ok) setHits((h) => h + 1);
    update(next); // el progreso se guarda en cada respuesta
  };

  /** "Mi respuesta era correcta": se recuerda esa respuesta y se corrige el fallo. */
  const markValid = () => {
    if (!result || result.ok || !ex || ex.format !== 'type') return;
    const key = aliasOf(ex.dir, result.typed);
    const aliases = state.aliases ?? {};
    const cur = aliases[ex.id] ?? [];
    let next: AppState = {
      ...state,
      aliases: { ...aliases, [ex.id]: cur.includes(key) ? cur : [...cur, key] },
      progress: { ...state.progress, [ex.id]: grade(result.prev, true, day) },
    };
    next = addXp(next, XP_TYPED);
    buzz('ok', settings.vibration);
    setResult({ ...result, ok: true, fixed: true, days: STEPS[next.progress[ex.id].box] });
    setHits((h) => h + 1);
    setXpGain((x) => x + XP_TYPED);
    update(next);
  };

  const next = () => {
    if (idx + 1 >= total && total >= 4) setPhase('match');
    setIdx((i) => i + 1);
    setResult(null);
    setInput('');
  };

  const toggleHidden = () => {
    if (!ex) return;
    update(isHidden ? unhideWord(state, ex.id) : hideWord(state, ex.id));
  };

  if (phase === 'match') {
    return (
      <MatchRound
        ids={list.map((e) => e.id)}
        onDone={(errors) => {
          if (errors >= 0) {
            const gain = Math.max(5, 15 - errors * 3);
            update(addXp(state, gain));
            setXpGain((x) => x + gain);
          }
          setPhase('ex');
        }}
      />
    );
  }

  // ---------- Pantalla final ----------
  if (!ex || !item) {
    const streak = currentStreak(state, day);
    const acc = total ? Math.round((hits / total) * 100) : 0;
    const msg = acc >= 90 ? 'end_msg_great' : acc >= 60 ? 'end_msg_good' : 'end_msg_keep';
    const trophy = !total ? '✅' : acc >= 90 ? '🏆' : acc >= 60 ? '🎉' : '💪';
    const stat = (emoji: string, node: ReactNode, label: string) => (
      <View style={s.statCard} key={label}>
        <Text style={s.statEmoji}>{emoji}</Text>
        {node}
        <Text style={s.statLabel} numberOfLines={2}>{label}</Text>
      </View>
    );
    return (
      <SafeAreaView style={s.root}>
        {total > 0 && acc >= 60 ? <Confetti colors={[c.blue, c.green, c.orange, c.purple, c.red]} /> : null}
        <View style={s.center}>
          <Pop>
            <View style={s.halo}>
              <Text style={s.big}>{trophy}</Text>
            </View>
          </Pop>
          <FadeIn delay={250}>
            <Text style={s.title}>{t(total ? 'end_title' : 'end_empty')}</Text>
            {total > 0 && <Text style={s.sub}>{t(msg)} · {t('end_accuracy', { n: acc })}</Text>}
          </FadeIn>
          {total > 0 && (
            <FadeIn delay={450} style={s.stats}>
              {stat('🎯', <CountUp to={hits} suffix={`/${total}`} style={s.statValue} delay={500} />, tt('end_label_hits'))}
              {xpGain > 0 && stat('⭐', <CountUp to={xpGain} suffix=" XP" style={[s.statValue, { color: c.orange }]} delay={650} />, tt('end_label_xp'))}
              {dailyCompleted && streak > 0 && stat('🔥', <CountUp to={streak} style={[s.statValue, { color: c.red }]} delay={800} />, tt('end_label_streak'))}
            </FadeIn>
          )}
        </View>
        <View style={{ gap: 12 }}>
          {onAgain && <Button label={t('btn_again')} onPress={onAgain} />}
          <Button
            label={t(onAgain ? 'btn_exit' : 'btn_continue')}
            onPress={onExit}
            outline={!!onAgain}
          />
        </View>
      </SafeAreaView>
    );
  }

  const long = ex.dir === 'cloze' || ex.dir === 'def-en';

  // ---------- Pregunta ----------
  return (
    <SafeAreaView style={s.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={s.header}>
          <Pressable onPress={onExit} hitSlop={12}>
            <Text style={s.close}>✕</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <GrowBar pct={pct / 100} color={c.green} track={c.border} height={12} />
          </View>
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {!result && (
            <>
              <Text style={[s.tag, { color: kc[item.kind] }]}>{t(KIND_KEY[item.kind])}</Text>
              <Text style={s.ask} numberOfLines={1} adjustsFontSizeToFit>{t(ASK_KEY[ex.dir])}</Text>
            </>
          )}

          <View style={s.promptRow}>
            <Text style={[s.prompt, long && s.promptLong]} numberOfLines={long ? 4 : 2} adjustsFontSizeToFit minimumFontScale={0.6}>{promptOf(item, ex.dir)}</Text>
            {ex.dir === 'en-es' && (
              <Pressable onPress={() => speak(item.en)} hitSlop={10} style={s.speakIcon}>
                <Text style={s.speakIconText}>🔊</Text>
              </Pressable>
            )}
          </View>
          {ex.dir === 'cloze' && item.exEs ? <Text style={s.hintLine}>{item.exEs}</Text> : null}

          {ex.format === 'choice' ? (
            <View style={{ gap: 8, marginTop: 4 }}>
              {ex.options!.map((o) => {
                const isCorrect = o.itemId === ex.id;
                const st = !result ? 'idle' : isCorrect ? 'good' : result.picked === o.itemId ? 'bad' : 'idle';
                // El significado va dentro de cada opción (correcta e incorrecta) tras responder
                const desc = result ? promptOf(ITEMS_BY_ID[o.itemId], ex.dir) : null;
                return (
                  <Pressable
                    key={o.itemId}
                    disabled={!!result}
                    onPress={() => submit(o.itemId)}
                    style={[s.option, st === 'good' && s.optGood, st === 'bad' && s.optBad]}
                  >
                    <Text style={s.optionText} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>{o.text}</Text>
                    {desc ? <Text style={s.optionDesc} numberOfLines={2}>{desc}</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={{ gap: 12, marginTop: 8 }}>
              <TextInput
                key={ex.id}
                style={[s.input, result && (result.ok ? s.optGood : s.optBad)]}
                value={input}
                onChangeText={setInput}
                editable={!result}
                autoFocus
                placeholder={t(wantsEnglish(ex.dir) ? 'ph_en' : 'ph_es')}
                placeholderTextColor={c.gray}
                keyboardAppearance={c.isDark ? 'dark' : 'light'}
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                returnKeyType="done"
                onSubmitEditing={() => submit()}
              />
              {!result && (
                <Button label={t('btn_check')} onPress={() => submit()} disabled={!input.trim()} />
              )}
            </View>
          )}

          {result && (
            <FadeIn from={18} style={[s.fb, { backgroundColor: result.ok ? c.greenLight : c.redLight }]}>
              <Text style={[s.fbTitle, { color: result.ok ? c.goodText : c.badText }]}>
                {t(result.ok ? 'fb_good' : 'fb_bad')}
              </Text>
              {result.note === 'spelling' ? <Text style={s.fbNote}>{t('fb_spelling')}</Text> : null}
              {result.note === 'form' ? (
                <Text style={s.fbNote}>{t('fb_form', { form: item.cloze?.form ?? item.en })}</Text>
              ) : null}
              {result.fixed ? <Text style={s.fbNote}>{t('fb_valid_saved')}</Text> : null}

              <Text style={s.fbAnswer} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75}>
                {item.en} = {item.es}
              </Text>
              <Text style={s.fbEx} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.8}>{item.ex}</Text>
              {item.exEs ? <Text style={s.fbExEs} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.8}>{item.exEs}</Text> : null}

              <View style={s.speakRow}>
                <Pressable onPress={() => speak(item.en)} style={s.pill} hitSlop={6}>
                  <Text style={s.pillText} numberOfLines={1}>🔊 {item.en}</Text>
                </Pressable>
                <Pressable onPress={() => speak(item.ex)} style={s.pill} hitSlop={6}>
                  <Text style={s.pillText}>🔊 {t('btn_listen_sentence')}</Text>
                </Pressable>
              </View>

              <View style={{ marginTop: 6, gap: 8 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {!result.ok && ex.format === 'type' ? (
                    <View style={{ flex: 1 }}>
                      <Button label={t('btn_valid')} onPress={markValid} outline small />
                    </View>
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Button label={tt(isHidden ? 'word_hidden' : 'hide_word')} onPress={toggleHidden} outline small />
                  </View>
                </View>
                <Button
                  label={t(idx + 1 >= total ? 'btn_finish' : 'btn_continue')}
                  onPress={next}
                  color={result.ok ? c.green : c.red}
                  shadow={result.ok ? c.greenDark : c.redDark}
                />
              </View>
            </FadeIn>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg, padding: 16 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 4 },
    big: { fontSize: 76 },
    halo: {
      width: 148,
      height: 148,
      borderRadius: 74,
      backgroundColor: c.card,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 4,
      borderColor: c.blueLight,
      ...elev(c, 2),
    },
    title: { fontSize: 30, fontWeight: '800', color: c.text, marginTop: 14, textAlign: 'center', letterSpacing: -0.4 },
    sub: { fontSize: 17, color: c.gray, marginTop: 6, fontWeight: '700', textAlign: 'center' },
    stats: { flexDirection: 'row', gap: 10, marginTop: 24, alignSelf: 'stretch' },
    statCard: { flex: 1, minHeight: 112, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 6, ...elev(c, 1) },
    statEmoji: { fontSize: 24 },
    statValue: { fontSize: 22, fontWeight: '800', color: c.text, marginTop: 2 },
    statLabel: { fontSize: 10, fontWeight: '800', color: c.gray, textTransform: 'uppercase', letterSpacing: 0.3, marginTop: 2, textAlign: 'center' },
    header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 },
    close: { fontSize: 20, color: c.muted, fontWeight: '800' },
    scroll: { paddingBottom: 12, gap: 4 },
    tag: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
    ask: { fontSize: 16, color: c.gray, fontWeight: '600', marginTop: 6 },
    promptRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4, marginBottom: 6 },
    prompt: { flexShrink: 1, fontSize: 30, fontWeight: '800', color: c.text },
    promptLong: { fontSize: 21, lineHeight: 28 },
    speakIcon: { padding: 6 },
    speakIconText: { fontSize: 26 },
    hintLine: { fontSize: 14, color: c.muted, fontStyle: 'italic', marginBottom: 8, lineHeight: 20 },
    option: {
      backgroundColor: c.card,
      borderRadius: 16,
      padding: 12,
      borderWidth: 1.5,
      borderColor: c.border,
      ...elev(c, 1),
    },
    optionText: { fontSize: 17, fontWeight: '700', color: c.text },
    optionDesc: { fontSize: 13, color: c.muted, fontWeight: '600', marginTop: 2 },
    optGood: { borderColor: c.green, backgroundColor: c.greenLight },
    optBad: { borderColor: c.red, backgroundColor: c.redLight },
    input: {
      backgroundColor: c.card,
      borderRadius: 16,
      padding: 16,
      fontSize: 18,
      color: c.text,
      borderWidth: 1.5,
      borderColor: c.border,
      ...elev(c, 1),
    },
    fb: { borderRadius: 18, padding: 10, gap: 2, marginTop: 6 },
    fbTitle: { fontSize: 17, fontWeight: '800' },
    fbNote: { fontSize: 14, color: c.warn, fontWeight: '600' },
    fbAnswer: { fontSize: 16, fontWeight: '700', color: c.text, marginTop: 2 },
    fbEx: { fontSize: 14, fontStyle: 'italic', color: c.text, lineHeight: 19 },
    fbExEs: { fontSize: 13, fontStyle: 'italic', color: c.muted, lineHeight: 18 },
    speakRow: { flexDirection: 'row', gap: 8, marginTop: 4, flexWrap: 'wrap' },
    pill: {
      flexShrink: 1,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: c.border,
      backgroundColor: c.card,
      paddingVertical: 4,
      paddingHorizontal: 10,
    },
    pillText: { fontSize: 13, fontWeight: '700', color: c.text },
  });
