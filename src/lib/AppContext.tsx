import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState as RNAppState, Text, View } from 'react-native';
import { addDays, todayStr } from './dates';
import { syncReminder, type ReminderStatus } from './notifications';
import { ensureDaily } from './srs';
import {
  defaultSettings,
  loadSettings,
  loadState,
  resetState,
  saveSettings,
  saveState,
} from './storage';
import type { AppState, Settings } from './types';

type Ctx = {
  state: AppState;
  day: string;                 // día actual (con el desplazamiento de pruebas)
  offset: number;              // días simulados (solo para pruebas)
  update: (next: AppState) => void;
  advanceDay: () => void;
  reset: () => Promise<void>;
  inSession: boolean;          // true mientras hay una sesión en pantalla (oculta las tabs)
  setInSession: (v: boolean) => void;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  testOpen: boolean;           // prueba de nivel en pantalla
  openTest: () => void;
  closeTest: () => void;
  reminderStatus: ReminderStatus;
  dailyDone: boolean;          // la sesión diaria de hoy ya está completa
};

const AppCtx = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp debe usarse dentro de <AppProvider>');
  return c;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<AppState | null>(null);
  const [offset, setOffset] = useState(0);
  const [tick, setTick] = useState(0);
  const [inSession, setInSession] = useState(false);
  const [settings, setSettingsState] = useState<Settings>(defaultSettings);
  const [settingsReady, setSettingsReady] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [reminderStatus, setReminderStatus] = useState<ReminderStatus>('off');

  useEffect(() => {
    loadState().then(setRaw);
    loadSettings().then((s) => {
      setSettingsState(s);
      setSettingsReady(true);
    });
  }, []);

  // Guarda los ajustes cada vez que cambian
  useEffect(() => {
    if (settingsReady) saveSettings(settings);
  }, [settings, settingsReady]);

  // Si la app vuelve a primer plano (p. ej. al día siguiente), recalcula el día
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active') setTick((t) => t + 1);
    });
    return () => sub.remove();
  }, []);

  const day = useMemo(() => addDays(todayStr(), offset), [offset, tick]);

  // El estado que ve la app siempre incluye la sesión diaria de hoy
  const state = useMemo(
    () => (raw ? ensureDaily(raw, day, settings.dailyCount, settings.topic, settings.difficulty) : null),
    [raw, day, settings.dailyCount, settings.topic, settings.difficulty]
  );

  useEffect(() => {
    if (raw && state && state !== raw) {
      setRaw(state);
      saveState(state);
    }
  }, [raw, state]);

  const dailyDone =
    !!state?.daily &&
    state.daily.day === day &&
    state.daily.ids.length > 0 &&
    state.daily.ids.every((id) => state.daily!.done.includes(id));

  // Programa el recordatorio: al abrir la app, al cambiar los ajustes y al completar la sesión de hoy
  const ready = settingsReady && !!state;
  const { enabled, hour, minute } = settings.reminder;
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    syncReminder({ enabled, hour, minute }, settings.lang, dailyDone).then((st) => {
      if (!cancelled) setReminderStatus(st);
    });
    return () => {
      cancelled = true;
    };
  }, [ready, enabled, hour, minute, settings.lang, dailyDone, tick]);

  const update = useCallback((next: AppState) => {
    setRaw(next);
    saveState(next);
  }, []);
  const advanceDay = useCallback(() => setOffset((o) => o + 1), []);
  const reset = useCallback(async () => {
    const empty = await resetState();
    setOffset(0);
    setRaw(empty);
  }, []);
  const setSettings = useCallback(
    (patch: Partial<Settings>) => setSettingsState((prev) => ({ ...prev, ...patch })),
    []
  );
  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const openTest = useCallback(() => setTestOpen(true), []);
  const closeTest = useCallback(() => setTestOpen(false), []);

  if (!state || !settingsReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>…</Text>
      </View>
    );
  }

  return (
    <AppCtx.Provider
      value={{
        state,
        day,
        offset,
        update,
        advanceDay,
        reset,
        inSession,
        setInSession,
        settings,
        setSettings,
        settingsOpen,
        openSettings,
        closeSettings,
        testOpen,
        openTest,
        closeTest,
        reminderStatus,
        dailyDone,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}
