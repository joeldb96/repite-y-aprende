import { useApp } from './AppContext';
import { translate, type Key } from './i18n';

type Vars = Record<string, string | number>;

/**
 * t  -> texto en una línea ("Comprobar / Check" en modo bilingüe)
 * tt -> texto apilado en dos líneas (para frases largas)
 */
export function useT() {
  const { settings } = useApp();
  const lang = settings.lang;
  return {
    lang,
    t: (key: Key, vars?: Vars) => translate(lang, key, vars),
    tt: (key: Key, vars?: Vars) => translate(lang, key, vars, true),
  };
}
