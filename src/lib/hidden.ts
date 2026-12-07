import type { AppState } from './types';

/** Marca una palabra como "ya la sé": no vuelve a salir en ninguna sesión. */
export const hideWord = (s: AppState, id: string): AppState =>
  (s.hidden ?? []).includes(id) ? s : { ...s, hidden: [...(s.hidden ?? []), id] };

/** Devuelve la palabra a la rotación. */
export const unhideWord = (s: AppState, id: string): AppState => ({
  ...s,
  hidden: (s.hidden ?? []).filter((x) => x !== id),
});
