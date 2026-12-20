import type { AppState, Item } from './types';
import { ITEMS, ITEMS_BY_ID } from './words';

/**
 * Qué se le enseña a la persona y qué tiene que responder:
 *  es-en  -> ve el español, responde el inglés
 *  en-es  -> ve el inglés, responde el español
 *  def-en -> ve la definición en inglés, responde la palabra
 *  cloze  -> ve la frase con un hueco, escribe lo que falta
 */
export type Direction = 'es-en' | 'en-es' | 'def-en' | 'cloze';
export type Option = { text: string; itemId: string };
export type Exercise = {
  id: string;
  dir: Direction;
  format: 'choice' | 'type';
  options?: Option[]; // solo en 'choice'; itemId indica a qué palabra pertenece cada opción
};

export const promptOf = (item: Item, dir: Direction): string => {
  switch (dir) {
    case 'es-en': return item.es;
    case 'en-es': return item.en;
    case 'def-en': return item.defEn ?? item.es;
    case 'cloze': return item.cloze?.blank ?? item.ex;
  }
};

export const answerOf = (item: Item, dir: Direction): string => {
  switch (dir) {
    case 'es-en': return item.en;
    case 'en-es': return item.es;
    case 'def-en': return item.en;
    case 'cloze': return item.cloze?.form ?? item.en;
  }
};

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Elige n distractores distintos de la misma clase; si se pide, solo palabras con ese dato */
function distractors(item: Item, n: number, need?: (i: Item) => boolean): Item[] {
  const ok = (i: Item) => i.id !== item.id && i.en !== item.en && i.es !== item.es && (!need || need(i));
  const same = ITEMS.filter((i) => i.kind === item.kind && ok(i));
  const pool = shuffle(same.length >= n ? same : ITEMS.filter(ok));
  return pool.slice(0, n);
}

const choiceOf = (id: string, item: Item, dir: Direction): Exercise => {
  const need = dir === 'cloze' ? (i: Item) => !!i.cloze : dir === 'def-en' ? (i: Item) => !!i.defEn : undefined;
  const options = shuffle<Option>([
    { text: answerOf(item, dir), itemId: item.id },
    ...distractors(item, 2, need).map((d) => ({ text: answerOf(d, dir), itemId: d.id })),
  ]);
  return { id, dir, format: 'choice', options };
};

/**
 * Crea los ejercicios de la sesión, subiendo la dificultad poco a poco según la caja (0-4):
 * - Caja 0 (nueva o fallada): elegir entre 3 opciones, traducción en ambos sentidos.
 * - Caja 1: elegir entre 3 opciones, añadiendo la definición en inglés.
 * - Caja 2: completar la frase eligiendo entre 3 opciones (si la palabra tiene frase).
 * - Caja 3 en adelante: escribir la respuesta (traducir, definición o frase).
 */
export function buildExercises(ids: string[], state: AppState): Exercise[] {
  const flip = Math.random() < 0.5;
  const offset = Math.floor(Math.random() * 4);
  return ids.map((id, i) => {
    const item = ITEMS_BY_ID[id];
    const box = state.progress[id]?.box ?? 0;
    const trans: Direction = (i % 2 === 0) !== flip ? 'es-en' : 'en-es';
    if (box === 0) return choiceOf(id, item, trans);
    if (box === 1) {
      const c: Direction[] = [trans, trans === 'es-en' ? 'en-es' : 'es-en'];
      if (item.defEn) c.push('def-en');
      return choiceOf(id, item, c[(i + offset) % c.length]);
    }
    if (box === 2) return choiceOf(id, item, item.cloze ? 'cloze' : item.defEn ? 'def-en' : trans);
    const cands: Direction[] = ['es-en', 'en-es'];
    if (item.defEn) cands.push('def-en');
    if (item.cloze) cands.push('cloze');
    return { id, dir: cands[(i + offset) % cands.length], format: 'type' as const };
  });
}

// ---------- Corrección de respuestas escritas ----------

/** Minúsculas, sin acentos, sin apóstrofes ni signos, espacios normalizados */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`´]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Quita artículo o "to" inicial para ser más permisivo con el inglés */
const stripLead = (s: string) => s.replace(/^(the|a|an|to) /, '');

/** "aprender (sin esfuerzo), recoger" -> ["aprender recoger", "aprender", "recoger"] */
function spanishAlternatives(es: string): string[] {
  const noParens = es.replace(/\([^)]*\)/g, ' ');
  const parts = noParens.split(/[,;/]/).map(norm).filter(Boolean);
  return [...new Set([norm(noParens), ...parts])];
}

function lev(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

/** Lado de la respuesta (para guardar respuestas válidas): español, inglés o hueco de frase */
const side = (dir: Direction) => (dir === 'en-es' ? 'es' : dir === 'cloze' ? 'cl' : 'en');

/** Clave con la que se guarda una respuesta que el usuario marcó como válida */
export const aliasOf = (dir: Direction, typed: string) => `${side(dir)}:${norm(typed)}`;

export type CheckResult = { ok: boolean; note?: 'spelling' | 'form' };

export function check(item: Item, dir: Direction, typed: string, aliases: string[] = []): CheckResult {
  let t = norm(typed);
  if (!t) return { ok: false };
  if (aliases.includes(aliasOf(dir, typed))) return { ok: true };

  let targets: string[];
  let baseOnly: string[] = [];
  if (dir === 'en-es') {
    targets = spanishAlternatives(item.es);
  } else if (dir === 'cloze') {
    targets = [norm(item.cloze?.form ?? item.en)];
    baseOnly = [norm(item.en)]; // el término tal cual, sin conjugar
  } else {
    targets = [stripLead(norm(item.en))];
    t = stripLead(t);
  }

  if (targets.includes(t)) return { ok: true };
  if (baseOnly.includes(t)) return { ok: true, note: 'form' };
  // Un fallo de una letra se acepta en palabras largas, avisando de la ortografía
  if ([...targets, ...baseOnly].some((x) => x.length >= 8 && lev(x, t) <= 1)) {
    return { ok: true, note: 'spelling' };
  }
  return { ok: false };
}
