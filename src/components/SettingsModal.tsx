import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../lib/AppContext';
import { exportBackup, parseBackup } from '../lib/backup';
import { CEFR_LABEL } from '../lib/difficulty';
import { testReminder } from '../lib/notifications';
import { pushSupported, isPushOn, enablePush, disablePush, updatePushTime } from '../lib/webpush';
import { elev, type Palette } from '../lib/theme';
import type { Lang, ThemeName } from '../lib/types';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';
import { Button } from './Button';
import AccountSection from './AccountSection';
import Toggle from './Toggle';

const LANGS: { value: Lang; label: string }[] = [
  { value: 'both', label: 'Español + English' },
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

const pad = (n: number) => String(n).padStart(2, '0');

export default function SettingsModal() {
  const {
    state,
    update,
    settings,
    setSettings,
    settingsOpen,
    closeSettings,
    openTest,
    openTutorial,
    day,
    offset,
    advanceDay,
    reset,
    reminderStatus,
    dailyDone,
  } = useApp();
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t, lang } = useT();
  const [notice, setNotice] = useState('');
  const [importText, setImportText] = useState('');

  const { enabled, hour, minute } = settings.reminder;
  const time = `${pad(hour)}:${pad(minute)}`;
  const setReminder = (patch: Partial<typeof settings.reminder>) =>
    setSettings({ reminder: { ...settings.reminder, ...patch } });
  const [pushOn, setPushOn] = useState(false);
  useEffect(() => { isPushOn().then(setPushOn).catch(() => undefined); }, []);
  useEffect(() => { if (pushOn) updatePushTime(hour, minute, lang).catch(() => undefined); }, [pushOn, hour, minute, lang]);
  // En la web, el interruptor del recordatorio activa/desactiva el push
  const onToggleReminder = async (v: boolean) => {
    setReminder({ enabled: v });
    if (!pushSupported) return;
    if (!v) { await disablePush(); setPushOn(false); return; }
    const r = await enablePush(hour, minute, lang);
    setPushOn(r === 'ok');
    setNotice(r === 'ok' ? 'Aviso push activado: llegará aunque la app esté cerrada.' : r === 'nologin' ? 'Inicia sesión (Cuenta) para recibir avisos push.' : r === 'denied' ? 'Permiso denegado: actívalo en los ajustes de Chrome.' : 'No se pudo activar el push.');
  };

  const themes: { value: ThemeName; label: string }[] = [
    { value: 'light', label: t('theme_light') },
    { value: 'dark', label: t('theme_dark') },
  ];

  const row = (selected: boolean, label: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={[s.option, selected && s.optionOn]}>
      <Text style={[s.optionText, selected && s.optionTextOn]}>{label}</Text>
      {selected ? <Text style={s.check}>✓</Text> : null}
    </Pressable>
  );

  const stepper = (label: string, onMinus: () => void, onPlus: () => void) => (
    <View style={s.stepper}>
      <Pressable onPress={onMinus} style={s.stepBtn} hitSlop={8}>
        <Text style={s.stepBtnText}>−</Text>
      </Pressable>
      <Text style={s.stepValue}>{label}</Text>
      <Pressable onPress={onPlus} style={s.stepBtn} hitSlop={8}>
        <Text style={s.stepBtnText}>+</Text>
      </Pressable>
    </View>
  );

  const reminderMsg =
    !enabled || reminderStatus === 'off'
      ? ''
      : reminderStatus === 'denied'
      ? t('rem_denied')
      : reminderStatus === 'error'
      ? t('rem_error')
      : t(dailyDone ? 'rem_done' : 'rem_ok', { time });

  const onTest = async () => {
    setNotice(t((await testReminder(lang)) ? 'test_sent' : 'test_denied'));
  };

  const onExport = () => {
    Share.share({ message: exportBackup(state) }).catch(() => undefined);
  };

  const onImport = () => {
    const parsed = parseBackup(importText);
    if (!parsed) {
      setNotice(t('import_bad'));
      return;
    }
    Alert.alert(t('import_title'), t('import_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('btn_import'),
        onPress: () => {
          update(parsed);
          setImportText('');
          setNotice(t('import_ok'));
        },
      },
    ]);
  };

  return (
    <Modal visible={settingsOpen} animationType="slide" onRequestClose={closeSettings} statusBarTranslucent>
      <SafeAreaProvider>
        <SafeAreaView style={s.root}>
          <View style={s.top}>
            <Text style={s.title}>{t('set_title')}</Text>
            <Pressable onPress={closeSettings} hitSlop={12}>
              <Text style={s.close}>✕</Text>
            </Pressable>
          </View>

          <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
            <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
              <Text style={s.section}>{t('set_theme')}</Text>
              <View style={s.group}>
                {themes.map((o) => row(settings.theme === o.value, o.label, () => setSettings({ theme: o.value })))}
              </View>

              <View style={{ marginTop: 20 }}>
                <Button
                  label={`📖 ${t('tut_open')}`}
                  onPress={() => {
                    closeSettings();
                    openTutorial();
                  }}
                  outline
                  small
                />
              </View>

              <Text style={[s.section, { marginTop: 24 }]}>{t('set_lang')}</Text>
              <View style={s.group}>
                {LANGS.map((o) => row(settings.lang === o.value, o.label, () => setSettings({ lang: o.value })))}
              </View>
              <Text style={s.note}>{t('set_lang_note')}</Text>

              <Text style={[s.section, { marginTop: 28 }]}>{t('set_daily')}</Text>
              <View style={s.timeRow}>
                {stepper(
                  String(settings.dailyCount),
                  () => setSettings({ dailyCount: Math.max(3, settings.dailyCount - (settings.dailyCount > 10 ? 5 : 1)) }),
                  () => setSettings({ dailyCount: Math.min(30, settings.dailyCount + (settings.dailyCount >= 10 ? 5 : 1)) })
                )}
              </View>
              <Text style={s.note}>{t('set_daily_note')}</Text>
              <View style={{ marginTop: 14 }}>
                <Toggle label={t('set_vibration')} value={settings.vibration} onChange={(v) => setSettings({ vibration: v })} />
              </View>

              {/* Dificultad 1-10 ~ CEFR */}
              <Text style={[s.section, { marginTop: 28 }]}>{t('set_difficulty')}</Text>
              <View style={s.diffCard}>
                <Text style={s.diffValue}>{t('diff_value', { n: settings.difficulty, cefr: CEFR_LABEL[settings.difficulty] })}</Text>
                {[[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]].map((rowNums) => (
                  <View key={rowNums[0]} style={s.diffRow}>
                    {rowNums.map((n) => {
                      const on = settings.difficulty === n;
                      return (
                        <Pressable
                          key={n}
                          onPress={() => setSettings({ difficulty: n })}
                          style={[s.diffCell, on && s.diffCellOn]}
                          accessibilityLabel={`${n} ${CEFR_LABEL[n]}`}
                        >
                          <Text style={[s.diffNum, on && s.diffNumOn]}>{n}</Text>
                          <Text style={[s.diffCefr, on && s.diffNumOn]} numberOfLines={1} adjustsFontSizeToFit>
                            {CEFR_LABEL[n]}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
              <Text style={s.note}>{t('set_difficulty_note')}</Text>
              <View style={{ marginTop: 10 }}>
                <Button
                  label={`🎯 ${t('set_level_test')}`}
                  onPress={() => {
                    closeSettings();
                    openTest();
                  }}
                  outline
                  small
                />
              </View>

              {/* Recordatorio diario */}
              <Text style={[s.section, { marginTop: 28 }]}>{t('set_reminder')}</Text>
              <Toggle label={t('set_reminder_on')} value={enabled} onChange={onToggleReminder} />
              {enabled && (
                <>
                  <Text style={[s.note, { marginTop: 14 }]}>{t('set_time')}</Text>
                  <View style={s.timeRow}>
                    {stepper(
                      pad(hour),
                      () => setReminder({ hour: (hour + 23) % 24 }),
                      () => setReminder({ hour: (hour + 1) % 24 })
                    )}
                    <Text style={s.colon}>:</Text>
                    {stepper(
                      pad(minute),
                      () => setReminder({ minute: (minute + 55) % 60 }),
                      () => setReminder({ minute: (minute + 5) % 60 })
                    )}
                  </View>
                  {reminderMsg ? <Text style={s.note}>{reminderMsg}</Text> : null}
                  {!pushSupported ? (
                    <View style={{ marginTop: 10 }}>
                      <Button label={t('btn_test_notif')} onPress={onTest} outline small />
                    </View>
                  ) : null}
                </>
              )}

              <AccountSection />

              {/* Copia de seguridad */}
              <Text style={[s.section, { marginTop: 28 }]}>{t('set_backup')}</Text>
              <Text style={[s.note, { marginTop: 0 }]}>{t('set_backup_note')}</Text>
              <View style={{ marginTop: 10 }}>
                <Button label={t('btn_export')} onPress={onExport} outline small />
              </View>
              <TextInput
                style={s.importBox}
                value={importText}
                onChangeText={setImportText}
                placeholder={t('ph_import')}
                placeholderTextColor={c.gray}
                keyboardAppearance={c.isDark ? 'dark' : 'light'}
                multiline
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Button label={t('btn_import')} onPress={onImport} outline small disabled={!importText.trim()} />

              {notice ? <Text style={[s.note, { color: c.blueDark, fontWeight: '800' }]}>{notice}</Text> : null}

              {/* Herramientas de prueba */}
              <Text style={[s.section, { marginTop: 28 }]}>{t('set_test')}</Text>
              <Text style={s.note}>{t('set_day', { day, n: offset })}</Text>
              <View style={{ gap: 10, marginTop: 6 }}>
                <Button label={t('set_advance')} onPress={advanceDay} outline small />
                <Button
                  label={t('set_reset')}
                  outline
                  small
                  onPress={() =>
                    Alert.alert(t('reset_title'), t('reset_msg'), [
                      { text: t('cancel'), style: 'cancel' },
                      { text: t('delete'), style: 'destructive', onPress: () => reset() },
                    ])
                  }
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg, paddingHorizontal: 20 },
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
    title: { fontSize: 28, fontWeight: '800', color: c.text },
    close: { fontSize: 22, color: c.muted, fontWeight: '800', padding: 4 },
    scroll: { paddingBottom: 40 },
    section: { fontSize: 14, fontWeight: '800', color: c.gray, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
    group: { gap: 10 },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: c.border,
      backgroundColor: c.card,
      paddingVertical: 14,
      paddingHorizontal: 16,
      ...elev(c, 1),
    },
    optionOn: { borderColor: c.blue, backgroundColor: c.blueLight },
    diffCard: { backgroundColor: c.card, borderRadius: 18, padding: 14, gap: 8, ...elev(c, 1) },
    diffValue: { fontSize: 20, fontWeight: '800', color: c.text, textAlign: 'center', marginBottom: 4 },
    diffRow: { flexDirection: 'row', gap: 8 },
    diffCell: {
      flex: 1,
      minHeight: 56,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: c.border,
      backgroundColor: c.bgSoft,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 2,
    },
    diffCellOn: { backgroundColor: c.blue, borderColor: c.blue },
    diffNum: { fontSize: 18, fontWeight: '800', color: c.text },
    diffNumOn: { color: '#fff' },
    diffCefr: { fontSize: 10, fontWeight: '700', color: c.muted, marginTop: 1 },
    optionText: { fontSize: 17, fontWeight: '700', color: c.text },
    optionTextOn: { color: c.blueDark },
    check: { fontSize: 18, fontWeight: '800', color: c.blueDark },
    note: { fontSize: 13, color: c.gray, fontWeight: '600', marginTop: 10, lineHeight: 18 },
    timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 8 },
    colon: { fontSize: 28, fontWeight: '800', color: c.text },
    stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    stepBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: c.card,
      ...elev(c, 1),
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepBtnText: { fontSize: 22, fontWeight: '800', color: c.text, marginTop: -2 },
    stepValue: { fontSize: 28, fontWeight: '800', color: c.text, minWidth: 40, textAlign: 'center' },
    importBox: {
      minHeight: 80,
      maxHeight: 140,
      marginVertical: 10,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: c.border,
      backgroundColor: c.bgSoft,
      padding: 12,
      fontSize: 13,
      color: c.text,
      textAlignVertical: 'top',
    },
  });
