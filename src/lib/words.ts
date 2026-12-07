import { CLOZE_FORMS, DEFINITIONS_EN } from '../data/enrich';
import { EXAMPLES_ES } from '../data/examples_es';
import { RAW } from '../data/vocabulary';
import { EXTRA } from '../data/vocabulary_extra';
import { THEMES } from '../data/vocabulary_themes';
import { MORE_THEMES } from '../data/themes_more';
import { levelOf } from '../data/levels';
import type { Item, Kind } from './types';

const KINDS: Kind[] = ['w', 'p', 'i'];
const MAX_CLOZE_WORDS = 4; // frases con huecos más largos que esto resultan pesadas de escribir

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Localiza en la frase la forma en que aparece el término (p. ej. "turn down" -> "turned down").
 * Admite sufijos en la primera palabra (-ed, -ing, -s...). Los verbos irregulares o las palabras
 * intercaladas se marcan con {llaves} en la frase o se indican en CLOZE_FORMS.
 */
function findForm(term: string, sentence: string): string | undefined {
  const words = term.trim().split(/\s+/);
  const first = esc(words[0]);
  const rest = words.slice(1).map(esc).join('\\s+');
  const pattern = words.length === 1 ? `\\b${first}\\w*` : `\\b${first}\\w*\\s+${rest}`;
  return new RegExp(pattern, 'i').exec(sentence)?.[0];
}

function buildCloze(term: string, ex: string, forced?: string) {
  let clean = ex;
  let form: string | undefined;
  if (/\{[^}]+\}/.test(ex)) {
    form = /\{([^}]+)\}/.exec(ex)?.[1];
    clean = ex.replace(/\{([^}]+)\}/g, '$1');
  } else {
    form = forced ?? findForm(term, clean);
  }
  if (!form || form.trim().split(/\s+/).length > MAX_CLOZE_WORDS) return { clean };
  const idx = clean.toLowerCase().indexOf(form.toLowerCase());
  if (idx < 0) return { clean };
  return {
    clean,
    cloze: {
      form: clean.slice(idx, idx + form.length),
      blank: clean.slice(0, idx) + '_____' + clean.slice(idx + form.length),
    },
  };
}

function build(): Item[] {
  const seen = new Set<string>();
  const byKind: Record<Kind, Item[]> = { w: [], p: [], i: [] };
  const rows = [...(RAW as unknown as string[][]), ...(EXTRA as string[][]), ...(THEMES as string[][]), ...MORE_THEMES];

  // Formato de cada entrada:
  //   [tipo, inglés, español, frase, (traducción de la frase), (definición en inglés), (id propio)]
  rows.forEach((row, n) => {
    const [kind, en, es, ex, exEsRaw, defRaw, customId, topicRaw, levelRaw] = row;
    const label = `entrada nº ${n + 1} (${en ?? '?'})`;

    if (!KINDS.includes(kind as Kind)) {
      console.warn(`[vocabulary] ${label}: tipo inválido "${kind}"`);
      return;
    }
    if (!en?.trim() || !es?.trim() || !ex?.trim()) {
      console.warn(`[vocabulary] ${label}: hay campos vacíos`);
      return;
    }
    // El id sale del término. Si algún día corriges el término de una palabra
    // y no quieres perder su progreso, añade como 7º campo su id antiguo.
    const id = customId?.trim() || `${kind}-${slug(en)}`;
    if (seen.has(id)) {
      console.warn(`[vocabulary] ${label}: id duplicado "${id}", se ignora`);
      return;
    }
    seen.add(id);
    const { clean, cloze } = buildCloze(en, ex.trim(), CLOZE_FORMS[id]);
    byKind[kind as Kind].push({
      id,
      kind: kind as Kind,
      topic: topicRaw?.trim() || 'general',
      level: levelOf(en.trim(), kind as Kind, levelRaw),
      en: en.trim(),
      es: es.trim(),
      ex: clean,
      exEs: exEsRaw?.trim() || EXAMPLES_ES[id] || undefined,
      defEn: defRaw?.trim() || DEFINITIONS_EN[id] || undefined,
      cloze,
    });
  });

  // Intercala los tres tipos para que las palabras nuevas vengan mezcladas
  const max = Math.max(...KINDS.map((k) => byKind[k].length));
  const out: Item[] = [];
  for (let k = 0; k < max; k++) {
    KINDS.forEach((t) => {
      const it = byKind[t][k];
      if (it) out.push(it);
    });
  }
  console.log(
    `[vocabulary] ${out.length} palabras cargadas (${out.filter((i) => i.cloze).length} con frase para completar)`
  );
  return out;
}

export const ITEMS: Item[] = build();
export const ITEMS_BY_ID: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
