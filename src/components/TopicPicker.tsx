import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useApp } from '../lib/AppContext';
import { elev, type Palette } from '../lib/theme';
import { ALL_TOPICS, parseTopics, toggleTopic, TOPICS, topicMastery } from '../lib/topics';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';

type Props = {
  /** Si se indica, el selector es controlado (p. ej. en Practicar); `null` = ninguno marcado. */
  value?: string | null;
  onChange?: (next: string | null) => void;
  /** Resalta el selector en rojo (falta elegir un tema). */
  invalid?: boolean;
};

/** Selector de tema con el dominio de cada uno (p. ej. "✈️ Viajes 3/16"). */
export default function TopicPicker({ value, onChange, invalid }: Props) {
  const { state, settings, setSettings } = useApp();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { lang } = useT();
  const label = (es: string, en: string) => (lang === 'en' ? en : es);
  const controlled = value !== undefined;
  const current = controlled ? value : settings.topic;

  const all = [{ id: ALL_TOPICS, emoji: '🎯', es: 'Todos', en: 'All' }, ...TOPICS];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.row}
      style={s.scroller}
    >
      {all.map((tp) => {
        const on = tp.id === ALL_TOPICS ? current === ALL_TOPICS : parseTopics(current).includes(tp.id);
        const m = topicMastery(state, tp.id);
        return (
          <Pressable
            key={tp.id}
            onPress={() => {
              const next = toggleTopic(current ?? null, tp.id);
              if (onChange) onChange(next);
              else setSettings({ topic: next ?? ALL_TOPICS });
            }}
            style={[s.chip, on && s.chipOn, invalid && !on && s.chipInvalid]}
          >
            <Text style={[s.text, on && s.textOn]}>
              {tp.emoji} {label(tp.es, tp.en)}
            </Text>
            <Text style={[s.sub, on && s.textOn]}>
              {m.mastered}/{m.total}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    scroller: { flexGrow: 0 },
    row: { gap: 8, paddingVertical: 6, paddingHorizontal: 2, paddingRight: 8 },
    chip: {
      paddingVertical: 7,
      paddingHorizontal: 13,
      borderRadius: 14,
      backgroundColor: c.card,
      borderWidth: 1.5,
      borderColor: c.border,
      alignItems: 'center',
      ...elev(c, 1),
    },
    chipOn: { borderColor: c.blue, backgroundColor: c.blueLight },
    chipInvalid: { borderColor: c.red },
    text: { fontSize: 14, fontWeight: '800', color: c.muted },
    textOn: { color: c.blueDark },
    sub: { fontSize: 11, fontWeight: '700', color: c.gray, marginTop: 1 },
  });
