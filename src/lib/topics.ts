import type { AppState } from './types';
import { ITEMS } from './words';
import { MASTERED_BOX } from './srs';

export type TopicDef = { id: string; emoji: string; es: string; en: string };

// Para añadir un tema: nueva entrada aquí + palabras con ese id en data/vocabulary_themes.ts
export const TOPICS: TopicDef[] = [
  { id: 'general', emoji: '🌐', es: 'General', en: 'General' },
  { id: 'viajes', emoji: '✈️', es: 'Viajes', en: 'Travel' },
  { id: 'casa', emoji: '🏠', es: 'Casa', en: 'Home' },
  { id: 'trabajos', emoji: '💼', es: 'Trabajos', en: 'Jobs' },
  { id: 'comida', emoji: '🍽️', es: 'Comida', en: 'Food' },
  { id: 'salud', emoji: '🩺', es: 'Salud', en: 'Health' },
  { id: 'data', emoji: '📊', es: 'Datos', en: 'Data' },
  { id: 'seguros', emoji: '🛡️', es: 'Seguros', en: 'Insurance' },
];

export const ALL_TOPICS = 'all';

/** La selección se guarda como texto: 'all' o ids separados por coma ('viajes,casa'). */
export const parseTopics = (sel: string | null | undefined): string[] =>
  !sel || sel === ALL_TOPICS ? [] : sel.split(',').filter(Boolean);

export const topicMatches = (sel: string | null | undefined, id: string) => {
  const list = parseTopics(sel);
  return list.length === 0 || list.includes(id);
};

/** Marca/desmarca un tema. 'Todos' es exclusivo. Devuelve null si no queda ninguno. */
export function toggleTopic(sel: string | null, id: string): string | null {
  if (id === ALL_TOPICS) return sel === ALL_TOPICS ? null : ALL_TOPICS;
  const cur = new Set(parseTopics(sel));
  if (cur.has(id)) cur.delete(id);
  else cur.add(id);
  if (!cur.size) return null;
  return TOPICS.filter((t) => cur.has(t.id)).map((t) => t.id).join(',');
}

/** Dominio por tema: palabras dominadas / total (sin contar ocultas). */
export function topicMastery(state: AppState, topic: string) {
  const hidden = new Set(state.hidden ?? []);
  const pool = ITEMS.filter((i) => topicMatches(topic, i.topic) && !hidden.has(i.id));
  const mastered = pool.filter((i) => (state.progress[i.id]?.box ?? 0) >= MASTERED_BOX).length;
  return { mastered, total: pool.length };
}
