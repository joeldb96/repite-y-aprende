import { useEffect, useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../lib/AppContext';
import type { Key } from '../lib/i18n';
import { elev, type Palette } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';
import { Button } from './Button';

const STEPS = [1, 2, 3, 4, 5, 6] as const;

/** Tutorial en pasos. Sale solo la primera vez y se puede volver a abrir desde Ajustes o el menú. */
export default function Tutorial() {
  const { tutorialOpen, openTutorial, closeTutorial, settings } = useApp();

  // Primera vez: lo abrimos automáticamente (tutorialSeen se guarda al cerrarlo)
  useEffect(() => {
    if (!settings.tutorialSeen) openTutorial();
  }, [settings.tutorialSeen, openTutorial]);

  return (
    <Modal visible={tutorialOpen} animationType="slide" onRequestClose={closeTutorial} statusBarTranslucent>
      <SafeAreaProvider>{tutorialOpen ? <Body onClose={closeTutorial} /> : null}</SafeAreaProvider>
    </Modal>
  );
}

function Body({ onClose }: { onClose: () => void }) {
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t, tt } = useT();
  const [i, setI] = useState(0);
  const n = STEPS[i];
  const last = i === STEPS.length - 1;
  const k = (suffix: string) => `tut_${n}_${suffix}` as Key;

  return (
    <SafeAreaView style={s.root}>
      <View style={s.dots}>
        {STEPS.map((x, j) => (
          <View key={x} style={[s.dot, j === i && s.dotOn]} />
        ))}
      </View>
      <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
        <Text style={s.emoji}>{t(k('e'))}</Text>
        <Text style={s.title}>{tt(k('t'))}</Text>
        <Text style={s.text}>{tt(k('b'))}</Text>
      </ScrollView>
      <View style={s.footer}>
        <Button label={t(last ? 'tut_done' : 'tut_next')} onPress={last ? onClose : () => setI(i + 1)} />
        <View style={s.row}>
          {i > 0 ? <Button label={t('tut_back')} onPress={() => setI(i - 1)} outline small /> : <View />}
          {!last ? <Button label={t('tut_skip')} onPress={onClose} outline small /> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 24, paddingTop: 12 },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 8 },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.border },
    dotOn: { backgroundColor: c.blue, width: 24 },
    body: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 20 },
    emoji: { fontSize: 72 },
    title: { fontSize: 26, fontWeight: '800', color: c.text, textAlign: 'center', letterSpacing: -0.3 },
    text: { fontSize: 16, fontWeight: '600', color: c.gray, textAlign: 'center', lineHeight: 24 },
    footer: { gap: 10, paddingBottom: 16 },
    row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  });
