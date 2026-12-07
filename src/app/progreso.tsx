import { useMemo, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeIn, GrowBar, PressScale } from '../components/Anim';
import { Header } from '../components/Header';
import { useApp } from '../lib/AppContext';
import { addDays } from '../lib/dates';
import { cefr } from '../lib/difficulty';
import { currentStreak, levelInfo } from '../lib/gamify';
import { unhideWord } from '../lib/hidden';
import { KIND_KEY } from '../lib/i18n';
import { MASTERED_BOX } from '../lib/srs';
import { elev, kindColor, type Palette } from '../lib/theme';
import type { Kind } from '../lib/types';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';
import { ITEMS, ITEMS_BY_ID } from '../lib/words';

const KINDS: Kind[] = ['w', 'p', 'i'];
type Sheet = 'help' | 'cal' | 'hard' | 'hidden' | null;

export default function Progreso() {
  const { state, day, update, settings, openTest } = useApp();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t, tt } = useT();
  const kc = kindColor(c);
  const [sheet, setSheet] = useState<Sheet>(null);

  const hiddenIds = state.hidden ?? [];
  const hiddenSet = new Set(hiddenIds);

  const known = Object.entries(state.progress).filter(([id]) => ITEMS_BY_ID[id] && !hiddenSet.has(id));
  const seen = known.length;
  const mastered = known.filter(([, p]) => p.box >= MASTERED_BOX).length;
  const dueNow = known.filter(([, p]) => p.due <= day).length;
  const hiddenItems = hiddenIds.map((id) => ITEMS_BY_ID[id]).filter(Boolean);

  const lv = levelInfo(state.xp);
  const streak = currentStreak(state, day);
  const doneSet = new Set(state.doneDays ?? []);
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(day, i - 13));
  const hard = known
    .filter(([, p]) => p.wrong > 0)
    .sort((a, b) => b[1].wrong - a[1].wrong || a[1].box - b[1].box)
    .slice(0, 10);

  const tile = (value: number, label: string, color: string, delay: number) => (
    <FadeIn key={label} delay={delay} style={s.tile}>
      <Text style={[s.tileValue, { color }]}>{value}</Text>
      <Text style={s.tileLabel} numberOfLines={2}>
        {label}
      </Text>
    </FadeIn>
  );

  const more: { id: Exclude<Sheet, null>; emoji: string; label: string }[] = [
    { id: 'cal', emoji: '📅', label: tt('pg_btn_cal') },
    { id: 'hard', emoji: '🧠', label: tt('pg_btn_hard') },
    { id: 'hidden', emoji: '🙈', label: tt('pg_btn_hidden') },
    { id: 'help', emoji: 'ⓘ', label: tt('pg_btn_help') },
  ];

  const sheetTitle: Record<Exclude<Sheet, null>, string> = {
    help: t('pg_help_title'),
    cal: t('pg_last14'),
    hard: t('pg_hard'),
    hidden: t('pg_hidden_list'),
  };

  const wordRow = (en: string, es: string, right: ReactNode, key: string) => (
    <View key={key} style={s.wordRow}>
      <View style={{ flex: 1 }}>
        <Text style={s.wordEn}>{en}</Text>
        <Text style={s.wordEs}>{es}</Text>
      </View>
      {right}
    </View>
  );

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={s.scroll}
        bounces={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
      >
        <Header title={t('pg_title')} emoji="📊" />

        {/* Nivel, XP y racha */}
        <FadeIn style={s.levelCard}>
          <View style={s.rowBetween}>
            <Text style={s.levelTitle}>🏅 {t('pg_level', { n: lv.level })}</Text>
            <Text style={s.levelXp}>{t('pg_xp', { a: lv.into, b: lv.needed })}</Text>
          </View>
          <GrowBar pct={lv.pct} color={c.orange} track={c.border} />
          <View style={[s.rowBetween, { marginTop: 10, marginBottom: 0 }]}>
            <Text style={s.levelTitle}>🔥 {streak}</Text>
            <Text style={s.levelXp}>{t('pg_best', { n: state.streak?.best ?? 0 })}</Text>
          </View>
        </FadeIn>

        <View style={s.tiles}>
          {tile(seen, tt('pg_seen'), c.blueDark, 60)}
          {tile(mastered, tt('pg_mastered'), c.goodText, 120)}
          {tile(dueNow, tt('pg_due'), c.orange, 180)}
          {tile(hiddenItems.length, tt('pg_hidden'), c.gray, 240)}
        </View>

        {/* Por tipo */}
        <FadeIn delay={200} style={s.card}>
          {KINDS.map((k) => {
            const total = ITEMS.filter((i) => i.kind === k).length;
            const done = ITEMS.filter((i) => i.kind === k && (state.progress[i.id] || hiddenSet.has(i.id))).length;
            return (
              <View key={k} style={{ gap: 5 }}>
                <View style={s.rowBetween}>
                  <Text style={s.kind}>{t(KIND_KEY[k])}</Text>
                  <Text style={s.kindCount}>
                    {done} / {total}
                  </Text>
                </View>
                <GrowBar pct={total ? done / total : 0} color={kc[k]} track={c.border} height={8} />
              </View>
            );
          })}
        </FadeIn>

        {/* Prueba de nivel */}
        <FadeIn delay={260}>
          <PressScale onPress={openTest} style={s.testCard}>
            <Text style={s.testEmoji}>🎯</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.testTitle}>{t('pt_title')}</Text>
              <Text style={s.testSub} numberOfLines={2}>
                {tt('pg_level_now', { n: settings.difficulty, cefr: cefr(settings.difficulty) })}
              </Text>
            </View>
            <Text style={s.arrow}>›</Text>
          </PressScale>
        </FadeIn>

        {/* Detalles en hojas desplegables */}
        <View style={s.moreRow}>
          {more.map((m, i) => (
            <FadeIn key={m.id} delay={300 + i * 50} style={{ flex: 1, alignSelf: 'stretch' }}>
              <PressScale outerStyle={{ flex: 1 }} onPress={() => setSheet(m.id)} style={s.moreBtn}>
                <Text style={s.moreEmoji}>{m.emoji}</Text>
                <Text style={s.moreLabel} numberOfLines={2}>
                  {m.label}
                </Text>
              </PressScale>
            </FadeIn>
          ))}
        </View>
      </ScrollView>

      <Modal visible={sheet !== null} transparent animationType="slide" onRequestClose={() => setSheet(null)} statusBarTranslucent>
        <View style={s.backdrop}>
          <Pressable style={{ flex: 1 }} onPress={() => setSheet(null)} />
          <View style={s.sheet}>
            <View style={s.sheetTop}>
              <Text style={s.sheetTitle}>{sheet ? sheetTitle[sheet] : ''}</Text>
              <Pressable onPress={() => setSheet(null)} hitSlop={12} style={s.closeBtn}>
                <Text style={s.close}>✕</Text>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 28, gap: 10 }}>
              {sheet === 'help' &&
                (['pg_help_1', 'pg_help_2', 'pg_help_3', 'pg_help_4'] as const).map((k) => (
                  <Text key={k} style={s.helpText}>
                    • {tt(k)}
                  </Text>
                ))}

              {sheet === 'cal' && (
                <>
                  <View style={s.cal}>
                    {last14.map((d) => (
                      <View key={d} style={[s.calDot, doneSet.has(d) && s.calDotOn, d === day && s.calDotToday]} />
                    ))}
                  </View>
                  <Text style={s.levelXp}>
                    🔥 {streak} · {t('pg_best', { n: state.streak?.best ?? 0 })}
                  </Text>
                </>
              )}

              {sheet === 'hard' &&
                (hard.length === 0 ? (
                  <Text style={s.helpText}>{t('pg_none')}</Text>
                ) : (
                  hard.map(([id, p]) =>
                    wordRow(ITEMS_BY_ID[id].en, ITEMS_BY_ID[id].es, <Text style={s.fails}>{t('pg_hard_fails', { n: p.wrong })}</Text>, id)
                  )
                ))}

              {sheet === 'hidden' &&
                (hiddenItems.length === 0 ? (
                  <Text style={s.helpText}>{t('pg_none')}</Text>
                ) : (
                  hiddenItems.map((it) =>
                    wordRow(
                      it.en,
                      it.es,
                      <Pressable onPress={() => update(unhideWord(state, it.id))} hitSlop={8}>
                        <Text style={s.restore}>{t('btn_restore')}</Text>
                      </Pressable>,
                      it.id
                    )
                  )
                ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    scroll: { flexGrow: 1, padding: 16, paddingTop: 8, paddingBottom: 10, gap: 8 },
    levelCard: { borderRadius: 20, backgroundColor: c.card, padding: 12, gap: 6, ...elev(c, 2) },
    levelTitle: { fontSize: 18, fontWeight: '800', color: c.text },
    levelXp: { fontSize: 13, fontWeight: '700', color: c.gray },
    tiles: { flexDirection: 'row', gap: 8 },
    tile: { flex: 1, borderRadius: 16, backgroundColor: c.card, paddingVertical: 6, alignItems: 'center', ...elev(c, 1) },
    tileValue: { fontSize: 22, fontWeight: '800' },
    tileLabel: { fontSize: 10, fontWeight: '700', color: c.gray, marginTop: 1, paddingHorizontal: 2, textAlign: 'center' },
    card: { backgroundColor: c.card, borderRadius: 18, padding: 10, gap: 6, ...elev(c, 1) },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    kind: { fontSize: 14, fontWeight: '700', color: c.text },
    kindCount: { fontSize: 13, fontWeight: '700', color: c.gray },
    testCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: c.blueLight,
      borderRadius: 18,
      padding: 10,
      borderWidth: 1.5,
      borderColor: c.blue,
    },
    testEmoji: { fontSize: 24 },
    testTitle: { fontSize: 17, fontWeight: '800', color: c.blueDark },
    testSub: { fontSize: 13, fontWeight: '700', color: c.muted, marginTop: 1 },
    arrow: { fontSize: 28, color: c.blueDark, fontWeight: '700' },
    moreRow: { flexDirection: 'row', gap: 8 },
    moreBtn: { flex: 1, minHeight: 58, borderRadius: 16, backgroundColor: c.card, paddingVertical: 8, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', gap: 2, ...elev(c, 1) },
    moreEmoji: { fontSize: 20, color: c.muted, fontWeight: '800' },
    moreLabel: { fontSize: 10.5, fontWeight: '800', color: c.muted, textAlign: 'center' },
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
    sheet: { backgroundColor: c.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, maxHeight: '75%' },
    sheetTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    sheetTitle: { fontSize: 22, fontWeight: '800', color: c.text, flex: 1 },
    closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', ...elev(c, 1) },
    close: { fontSize: 15, color: c.muted, fontWeight: '800' },
    helpText: { fontSize: 14, color: c.muted, lineHeight: 21, fontWeight: '600' },
    cal: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    calDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: c.border },
    calDotOn: { backgroundColor: c.green },
    calDotToday: { borderWidth: 2.5, borderColor: c.blue },
    wordRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderRadius: 14, padding: 12 },
    wordEn: { fontSize: 16, fontWeight: '700', color: c.text },
    wordEs: { fontSize: 13, color: c.gray, fontWeight: '600' },
    restore: { fontSize: 14, fontWeight: '800', color: c.blueDark },
    fails: { fontSize: 13, fontWeight: '800', color: c.badText },
  });
