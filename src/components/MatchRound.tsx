import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../lib/AppContext';
import { buzz } from '../lib/haptics';
import { elev, type Palette } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';
import { ITEMS_BY_ID } from '../lib/words';
import { Button } from './Button';

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const short = (es: string) => es.replace(/\([^)]*\)/g, '').split(/[,;/]/)[0].trim();

/** Ronda de emparejar: une cada término en inglés con su significado. */
export default function MatchRound({ ids, onDone }: { ids: string[]; onDone: (errors: number) => void }) {
  const { settings } = useApp();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { lang } = useT();
  const pairs = useMemo(() => ids.slice(0, 5).map((id) => ITEMS_BY_ID[id]), [ids]);
  const left = useMemo(() => shuffle(pairs), [pairs]);
  const right = useMemo(() => shuffle(pairs), [pairs]);
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const [errors, setErrors] = useState(0);
  const finished = matched.length === pairs.length;

  const pickRight = (id: string) => {
    if (!sel || matched.includes(id)) return;
    if (sel === id) {
      buzz('ok', settings.vibration);
      setMatched((m) => [...m, id]);
      setSel(null);
    } else {
      buzz('bad', settings.vibration);
      setErrors((e) => e + 1);
      setBad(id);
      setTimeout(() => setBad(null), 500);
    }
  };

  return (
    <SafeAreaView style={s.root}>
      <Text style={s.title}>🧩 {lang === 'en' ? 'Match them up' : 'Une las parejas'}</Text>
      <Text style={s.sub}>
        {lang === 'en' ? 'Tap the English term, then its meaning.' : 'Toca el término en inglés y luego su significado.'}
      </Text>
      <View style={s.cols}>
        <View style={s.col}>
          {left.map((it) => {
            const done = matched.includes(it.id);
            return (
              <Pressable
                key={it.id}
                disabled={done}
                onPress={() => {
                  buzz('tap', settings.vibration);
                  setSel(it.id);
                }}
                style={[s.cell, sel === it.id && s.cellSel, done && s.cellDone]}
              >
                <Text style={s.cellText}>{it.en}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={s.col}>
          {right.map((it) => {
            const done = matched.includes(it.id);
            return (
              <Pressable
                key={it.id}
                disabled={done}
                onPress={() => pickRight(it.id)}
                style={[s.cell, done && s.cellDone, bad === it.id && s.cellBad]}
              >
                <Text style={s.cellText}>{short(it.es)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {finished ? (
        <Button label={lang === 'en' ? 'Continue' : 'Continuar'} onPress={() => onDone(errors)} />
      ) : (
        <Button label={lang === 'en' ? 'Skip' : 'Saltar'} onPress={() => onDone(-1)} outline small />
      )}
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg, padding: 20, gap: 14 },
    title: { fontSize: 26, fontWeight: '800', color: c.text, letterSpacing: -0.3 },
    sub: { fontSize: 15, color: c.gray, fontWeight: '600' },
    cols: { flex: 1, flexDirection: 'row', gap: 12 },
    col: { flex: 1, gap: 10, justifyContent: 'center' },
    cell: {
      minHeight: 64,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 18,
      borderWidth: 1.5,
      borderColor: c.border,
      backgroundColor: c.card,
      padding: 8,
      ...elev(c, 1),
    },
    cellSel: { borderColor: c.blue, backgroundColor: c.blueLight },
    cellDone: { borderColor: c.green, backgroundColor: c.greenLight, opacity: 0.6 },
    cellBad: { borderColor: c.red, backgroundColor: c.redLight },
    cellText: { fontSize: 16, fontWeight: '700', color: c.text, textAlign: 'center' },
  });
