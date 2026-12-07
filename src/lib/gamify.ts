import { addDays } from './dates';
import type { AppState } from './types';

export const XP_CHOICE = 10;      // acierto con 2 opciones
export const XP_TYPED = 15;       // acierto escribiendo
export const XP_DAILY_BONUS = 20; // por completar la sesión diaria

export const answerXp = (ok: boolean, format: 'choice' | 'type') =>
  ok ? (format === 'type' ? XP_TYPED : XP_CHOICE) : 0;

/** XP necesarios para llegar a un nivel: 100, 300, 600, 1000... */
export const levelStart = (level: number) => 50 * (level - 1) * level;

export function levelInfo(xp: number) {
  let level = 1;
  while (levelStart(level + 1) <= xp) level++;
  const base = levelStart(level);
  const needed = levelStart(level + 1) - base;
  const into = xp - base;
  return { level, into, needed, pct: needed ? into / needed : 0 };
}

/** Racha vigente: sigue viva si se completó hoy o ayer. */
export function currentStreak(state: AppState, today: string): number {
  const { count, last } = state.streak;
  if (!last) return 0;
  return last === today || last === addDays(today, -1) ? count : 0;
}

export const addXp = (state: AppState, n: number): AppState =>
  n ? { ...state, xp: state.xp + n } : state;

/**
 * Si ya están hechas todas las palabras de la sesión diaria y aún no se había
 * registrado, la da por completada: bonus de XP, racha y marca en el calendario.
 */
export function completeDailyIfDone(
  state: AppState,
  today: string
): { state: AppState; bonus: number; completed: boolean } {
  const d = state.daily;
  if (!d || d.day !== today || d.completed || d.ids.length === 0) return { state, bonus: 0, completed: false };
  if (!d.ids.every((id) => d.done.includes(id))) return { state, bonus: 0, completed: false };

  const prev = state.streak;
  const count = prev.last === today ? prev.count : prev.last === addDays(today, -1) ? prev.count + 1 : 1;
  return {
    state: {
      ...state,
      xp: state.xp + XP_DAILY_BONUS,
      daily: { ...d, completed: true },
      streak: { count, last: today, best: Math.max(prev.best, count) },
      doneDays: [...state.doneDays.filter((x) => x !== today), today].slice(-120),
    },
    bonus: XP_DAILY_BONUS,
    completed: true,
  };
}
