import { clampLevel, levelOfItem } from './difficulty';
import type { Item } from './types';
import { ITEMS } from './words';

export const PLACEMENT_QUESTIONS = 30;

export type PlacementQ = {
  id: string;        // palabra correcta
  level: number;     // nivel objetivo de la pregunta (1-10)
  def: string;       // definición en inglés
  options: { id: string; en: string }[];
};

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Nº de opciones: 2 al principio, 3 en el tramo medio y 4 al final. */
const optionsFor = (q: number) => (q < 10 ? 2 : q < 20 ? 3 : 4);

/** Crea ~30 preguntas de dificultad creciente: definición en inglés -> palabra. */
export function buildPlacement(): PlacementQ[] {
  const pool = ITEMS.filter((i) => !!i.defEn);
  const used = new Set<string>();
  const out: PlacementQ[] = [];

  for (let q = 0; q < PLACEMENT_QUESTIONS; q++) {
    const target = clampLevel(1 + (q * 9) / (PLACEMENT_QUESTIONS - 1));
    // palabra con el nivel pedido (o el más cercano disponible)
    const free = pool.filter((i) => !used.has(i.id));
    let best: Item[] = [];
    let bestDist = 99;
    for (const i of free) {
      const d = Math.abs(levelOfItem(i) - target);
      if (d < bestDist) {
        bestDist = d;
        best = [i];
      } else if (d === bestDist) best.push(i);
    }
    const item = best[Math.floor(Math.random() * best.length)];
    if (!item) break;
    used.add(item.id);

    const n = optionsFor(q) - 1;
    const others = pool.filter((i) => i.id !== item.id && i.en.toLowerCase() !== item.en.toLowerCase());
    // distractores del mismo tipo y de nivel parecido; si faltan, se completa con el resto
    const near = shuffle(others.filter((i) => i.kind === item.kind && Math.abs(levelOfItem(i) - levelOfItem(item)) <= 2));
    const rest = shuffle(others.filter((i) => !near.includes(i)));
    const distract = [...near, ...rest].slice(0, n);

    out.push({
      id: item.id,
      level: levelOfItem(item),
      def: item.defEn as string,
      options: shuffle([item, ...distract]).map((i) => ({ id: i.id, en: i.en })),
    });
  }
  return out;
}

/**
 * Estima el nivel 1-10 con máxima verosimilitud: la probabilidad de acertar sube con
 * (nivel del usuario − nivel de la pregunta) y nunca baja del azar (1/nº de opciones).
 */
export function estimateLevel(answers: { level: number; options: number; ok: boolean }[]): number {
  if (!answers.length) return 5;
  let bestD = 5;
  let bestLL = -Infinity;
  const winners: number[] = [];
  for (let d = 1; d <= 10.001; d += 0.25) {
    let ll = 0;
    for (const a of answers) {
      const g = 1 / a.options;
      const p = g + (1 - g) / (1 + Math.exp(-1.1 * (d - a.level)));
      ll += Math.log(a.ok ? p : 1 - p);
    }
    if (ll > bestLL + 1e-9) {
      bestLL = ll;
      bestD = d;
      winners.length = 0;
      winners.push(d);
    } else if (Math.abs(ll - bestLL) <= 1e-9) winners.push(d);
  }
  const mean = winners.length ? winners.reduce((a, b) => a + b, 0) / winners.length : bestD;
  return clampLevel(mean);
}
