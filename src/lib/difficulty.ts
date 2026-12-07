import type { Item } from './types';

export const DEFAULT_DIFFICULTY = 5;

/** Equiparación nivel 1-10 -> CEFR */
export const CEFR_LABEL: Record<number, string> = {
  1: 'A1',
  2: 'A1+/A2',
  3: 'A2',
  4: 'A2+/B1',
  5: 'B1',
  6: 'B1+/B2',
  7: 'B2',
  8: 'B2+/C1',
  9: 'C1',
  10: 'C2',
};

export const clampLevel = (n: unknown): number => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(10, Math.max(1, v)) : DEFAULT_DIFFICULTY;
};

export const cefr = (level: number) => CEFR_LABEL[clampLevel(level)];

/** Nivel de una palabra (ausente = 5) */
export const levelOfItem = (i: Pick<Item, 'level'>): number => {
  const n = Number(i.level);
  return n >= 1 && n <= 10 ? n : DEFAULT_DIFFICULTY;
};

/**
 * Deja las palabras con nivel dentro de ±1 del elegido. Si quedan menos de `min`,
 * amplía el rango SOLO hacia abajo, un nivel cada vez (primero los más cercanos al elegido),
 * de modo que nunca se salta a palabras fáciles si hay niveles más próximos con palabras.
 * Solo si, llegando al nivel 1, aún faltan palabras, se amplía hacia arriba paso a paso.
 */
export function filterByLevel<T extends Pick<Item, 'level'>>(pool: T[], difficulty: number, min: number): T[] {
  const d = clampLevel(difficulty);
  const need = Math.max(1, min);
  const lv = pool.map((i) => levelOfItem(i));
  const pick = (lo: number, hi: number) => pool.filter((_, k) => lv[k] >= lo && lv[k] <= hi);
  let lo = d - 1;
  let hi = d + 1;
  let out = pick(lo, hi);
  while (out.length < need && lo > 1) {
    lo--;
    out = pick(lo, hi);
  }
  while (out.length < need && hi < 10) {
    hi++;
    out = pick(lo, hi);
  }
  return out;
}