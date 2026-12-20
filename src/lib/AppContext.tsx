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
import { pullCloud, pushCloud } from './cloud';
import { addDays, todayStr } from './dates';
import { supabase } from './supabase';
import { syncReminder, type ReminderStatus } from './notifications';
import { markDonePush } from './webpush';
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
  tutorialOpen: boolean;       // tutorial en pantalla
  openTutorial: () => void;
  closeTutorial: () => void;
  reminderStatus: ReminderStatus;
  dailyDone: boolean;          // la sesión diaria de hoy ya está completa
  user: { id: string; email: string } | null; // cuenta en la nube (null = sin sesión)
  syncStatus: 'off' | 'syncing' | 'ok' | 'error';
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  changePassword: (password: string) => Promise<string | null>;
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
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [reminderStatus, setReminderStatus] = useState<ReminderStatus>('off');
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [pulledFor, setPulledFor] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'off' | 'syncing' | 'ok' | 'error'>('off');

  // Sesión de la cuenta: se recupera al abrir y se actualiza al entrar/salir
  useEffect(() => {
    if (!supabase) return;
    const toUser = (s: any) => (s?.user ? { id: s.user.id as string, email: (s.user.email ?? '') as string } : null);
    supabase.auth.getSession().then(({ data }) => setUser(toUser(data.session)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(toUser(session)));
    return () => sub.subscription.unsubscribe();
  }, []);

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

  // Web push: si ya completó la sesión de hoy, el servidor no debe avisar
  useEffect(() => {
    if (ready && dailyDone && offset === 0) markDonePush(todayStr()).catch(() => undefined);
  }, [ready, dailyDone, offset]);

  // Al iniciar sesión: descarga lo de la nube; si tiene más XP que lo local, lo sustituye
  useEffect(() => {
    if (!user) {
      setPulledFor(null);
      setSyncStatus('off');
      return;
    }
    if (!raw || !settingsReady || pulledFor === user.id) return;
    let cancelled = false;
    setSyncStatus('syncing');
    pullCloud(user.id)
      .then((row) => {
        if (cancelled) return;
        if (row && (row.state?.xp ?? 0) > raw.xp) {
          const merged = { ...raw, ...row.state } as AppState;
          setRaw(merged);
          saveState(merged);
          if (row.settings) setSettingsState((p) => ({ ...p, ...row.settings }) as Settings);
        }
        setPulledFor(user.id);
      })
      .catch((e) => {
        console.warn('[cloud] pull', e);
        if (!cancelled) setSyncStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [user, raw, settingsReady, pulledFor]);

  // Sube los cambios (con 3 s de espera para no enviar en cada toque)
  useEffect(() => {
    if (!user || pulledFor !== user.id || !raw) return;
    setSyncStatus('syncing');
    const id = setTimeout(() => {
      pushCloud(user.id, raw, settings)
        .then(() => setSyncStatus('ok'))
        .catch((e) => {
          console.warn('[cloud] push', e);
          setSyncStatus('error');
        });
    }, 3000);
    return () => clearTimeout(id);
  }, [user, pulledFor, raw, settings]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return 'Nube no configurada';
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }, []);
  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) return 'Nube no configurada';
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return error.message;
    return data.session ? null : 'CONFIRM_EMAIL';
  }, []);
  const changePassword = useCallback(async (password: string) => {
    if (!supabase) return 'Nube no configurada';
    const { error } = await supabase.auth.updateUser({ password });
    return error ? error.message : null;
  }, []);
  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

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
  const openTutorial = useCallback(() => setTutorialOpen(true), []);
  const closeTutorial = useCallback(() => {
    setTutorialOpen(false);
    setSettingsState((p) => (p.tutorialSeen ? p : { ...p, tutorialSeen: true }));
  }, []);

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
        tutorialOpen,
        openTutorial,
        closeTutorial,
        reminderStatus,
        dailyDone,
        user,
        syncStatus,
        signIn,
        signUp,
        signOut,
        changePassword,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}
