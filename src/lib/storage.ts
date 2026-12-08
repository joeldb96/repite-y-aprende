import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppState, Settings } from './types';

const KEY = 'vocab_v2';
const OLD_KEY = 'vocab_v1'; // progreso de prueba anterior: se descarta
const SETTINGS_KEY = 'vocab_settings_v1';

export const emptyState = (): AppState => ({
  version: 2,
  progress: {},
  daily: null,
  dailyLog: [],
  hidden: [],
  xp: 0,
  streak: { count: 0, last: null, best: 0 },
  doneDays: [],
  aliases: {},
});

export const defaultSettings: Settings = {
  theme: 'light',
  lang: 'both',
  reminder: { enabled: true, hour: 21, minute: 30 },
  topic: 'all',
  dailyCount: 5,
  vibration: true,
  difficulty: 5,
  tutorialSeen: false,
};

export async function loadState(): Promise<AppState> {
  try {
    await AsyncStorage.removeItem(OLD_KEY);
    const raw = await AsyncStorage.getItem(KEY);
    // Se fusiona con el estado vacío: así, al añadir campos nuevos, no se rompe nada
    if (raw) return { ...emptyState(), ...JSON.parse(raw) };
  } catch (e) {
    console.warn('[storage] no se pudo leer el progreso', e);
  }
  return emptyState();
}

export async function saveState(s: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) {
    console.warn('[storage] no se pudo guardar el progreso', e);
  }
}

/** Borra solo el progreso; los ajustes (tema, idioma, recordatorio) se conservan. */
export async function resetState(): Promise<AppState> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch (e) {
    console.warn('[storage] no se pudo borrar', e);
  }
  return emptyState();
}

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const d = Math.round(Number(p.difficulty));
      return {
        ...defaultSettings,
        ...p,
        difficulty: d >= 1 && d <= 10 ? d : defaultSettings.difficulty,
        reminder: { ...defaultSettings.reminder, ...(p.reminder ?? {}) },
      };
    }
  } catch (e) {
    console.warn('[storage] no se pudieron leer los ajustes', e);
  }
  return defaultSettings;
}

export async function saveSettings(s: Settings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch (e) {
    console.warn('[storage] no se pudieron guardar los ajustes', e);
  }
}
