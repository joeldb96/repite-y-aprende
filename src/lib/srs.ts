import { addDays } from './dates';
import { DEFAULT_DIFFICULTY, filterByLevel } from './difficulty';
import type { AppState, Item, Progress } from './types';
import { topicMatches } from './topics';
import { ITEMS } from './words';

export const DAILY_COUNT = 5;          // palabras por sesión diaria
export const MAX_REVIEWS_PER_DAY = 3;  // tope de repasos para que sigan entrando nuevas
export const STEPS = [2, 4, 7, 14, 30]; // días hasta el próximo repaso (mínimo 2)
export const MASTERED_BOX = 3;          // nivel a partir del cual se considera "dominada"

/** Actualiza el progreso de una palabra tras responderla. */
export function grade(p: Progress | undefined, ok: boolean, today: string): Progress {
  const prev: Progress = p ?? { box: 0, due: today, lastSeen: today, seen: 0, wrong: 0 };
  const box = ok ? Math.min(prev.box + 1, STEPS.length - 1) : 0;
  return {
    box,
    due: addDays(today, STEPS[box]),
    lastSeen: today,
    seen: prev.seen + 1,
    wrong: prev.wrong + (ok ? 0 : 1),
  };
}

/** Elige las 5 palabras del día. Nunca incluye las de ayer ni las ocultas. */
export function pickDaily(
  state: AppState,
  today: string,
  count = DAILY_COUNT,
  topic = 'all',
  difficulty = DEFAULT_DIFFICULTY
): string[] {
  const yesterday = addDays(today, -1);
  const banned = new Set(state.dailyLog.find((l) => l.day === yesterday)?.ids ?? []);
  const hidden = new Set(state.hidden ?? []);
  const pool = filterByLevel(
    ITEMS.filter((i) => !banned.has(i.id) && !hidden.has(i.id) && topicMatches(topic, i.topic)),
    difficulty,
    Math.max(count * 3, 15) // margen para que haya repasos y palabras nuevas entre las que elegir
  );

  const byDue = (a: Item, b: Item) =>
    state.progress[a.id].due.localeCompare(state.progress[b.id].due) ||
    state.progress[a.id].box - state.progress[b.id].box;

  const due = pool
    .filter((i) => state.progress[i.id] && state.progress[i.id].due <= today)
    .sort(byDue);
  const fresh = pool.filter((i) => !state.progress[i.id]);

  const picked: Item[] = [];
  const add = (list: Item[], max: number) => {
    for (const it of list) {
      if (picked.length >= count || max <= 0) return;
      if (!picked.includes(it)) {
        picked.push(it);
        max--;
      }
    }
  };

  add(due, Math.min(MAX_REVIEWS_PER_DAY * Math.ceil(count / DAILY_COUNT), count)); // 1) repasos pendientes (con tope)
  add(fresh, count);             // 2) nuevas hasta completar
  add(due, count);               // 3) si no quedan nuevas, más repasos
  // 4) último recurso: adelantar repasos aún no vencidos
  add(
    pool.filter((i) => state.progress[i.id] && !due.includes(i)).sort(byDue),
    count
  );

  return picked.map((i) => i.id);
}

/** Crea la sesión diaria de hoy si todavía no existe (y la deja fija todo el día). */
export function ensureDaily(
  state: AppState,
  today: string,
  count = DAILY_COUNT,
  topic = 'all',
  difficulty = DEFAULT_DIFFICULTY
): AppState {
  const d = state.daily;
  if (d && d.day === today) {
    // Si ya empezó la sesión, no se cambia; si no, se adapta al tema / nº de palabras / dificultad elegidos
    const same =
      (d.topic ?? 'all') === topic && (d.count ?? DAILY_COUNT) === count && (d.level ?? difficulty) === difficulty;
    if (same || d.done.length > 0) return state;
  }
  const ids = pickDaily(state, today, count, topic, difficulty);
  const dailyLog = [...state.dailyLog.filter((l) => l.day !== today), { day: today, ids }].slice(-14);
  return { ...state, daily: { day: today, ids, done: [], topic, count, level: difficulty }, dailyLog };
}

/** Registra la respuesta de una palabra (sirve para la diaria y la práctica libre). */
export function gradeWord(state: AppState, id: string, ok: boolean, today: string): AppState {
  const progress = { ...state.progress, [id]: grade(state.progress[id], ok, today) };
  const d = state.daily;
  const daily =
    d && d.day === today && d.ids.includes(id) && !d.done.includes(id)
      ? { ...d, done: [...d.done, id] }
      : d;
  return { ...state, progress, daily };
}
