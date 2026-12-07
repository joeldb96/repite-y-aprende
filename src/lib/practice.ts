import type { AppState, Item, Mode } from './types';
import { filterByLevel } from './difficulty';
import { ITEMS } from './words';
import { topicMatches } from './topics';

export const PRACTICE_COUNT = 10; // palabras por defecto en una ronda de práctica libre

const inMode = (i: Item, mode: Mode) => mode === 'mix' || i.kind === mode;

/**
 * Palabras que una ronda puede ofrecer hoy: del modo elegido, no ocultas,
 * que no sean de la sesión diaria de hoy y que no se hayan visto ya hoy.
 */
function available(state: AppState, mode: Mode, today: string, topic = 'all', difficulty = 5, min = 10): Item[] {
  const hidden = new Set(state.hidden ?? []);
  const dailyToday = state.daily && state.daily.day === today ? state.daily.ids : [];
  const pool = ITEMS.filter(
    (i) =>
      inMode(i, mode) &&
      topicMatches(topic, i.topic) &&
      !hidden.has(i.id) &&
      !dailyToday.includes(i.id) &&
      state.progress[i.id]?.lastSeen !== today
  );
  return filterByLevel(pool, difficulty, min);
}

export function modeStats(state: AppState, mode: Mode, today: string, topic = 'all', difficulty = 5, size = PRACTICE_COUNT) {
  const pool = available(state, mode, today, topic, difficulty, size);
  return {
    due: pool.filter((i) => state.progress[i.id] && state.progress[i.id].due <= today).length,
    fresh: pool.filter((i) => !state.progress[i.id]).length,
  };
}

/**
 * Palabras para una ronda de práctica libre:
 * 1) repasos pendientes, 2) nuevas, 3) el resto por fecha de repaso.
 * count = 0 significa "todas las disponibles".
 */
export function pickPractice(
  state: AppState,
  mode: Mode,
  today: string,
  count = PRACTICE_COUNT,
  topic = 'all',
  difficulty = 5
): string[] {
  const pool = available(state, mode, today, topic, difficulty, count > 0 ? count : 10);
  const byDue = (a: Item, b: Item) =>
    state.progress[a.id].due.localeCompare(state.progress[b.id].due);

  const due = pool.filter((i) => state.progress[i.id] && state.progress[i.id].due <= today).sort(byDue);
  const fresh = pool.filter((i) => !state.progress[i.id]);
  const rest = pool.filter((i) => state.progress[i.id] && state.progress[i.id].due > today).sort(byDue);

  const all = [...due, ...fresh, ...rest];
  return (count > 0 ? all.slice(0, count) : all).map((i) => i.id);
}
