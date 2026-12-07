import { emptyState } from './storage';
import type { AppState } from './types';

/** Texto JSON con todo el progreso, listo para compartir o guardar. */
export function exportBackup(state: AppState): string {
  return JSON.stringify({ app: 'english-daily', v: 1, at: new Date().toISOString(), state });
}

/** Lee una copia de seguridad. Devuelve null si no es válida. */
export function parseBackup(text: string): AppState | null {
  try {
    const o = JSON.parse(text.trim());
    const s = o?.state;
    if (o?.app !== 'english-daily' || !s || typeof s.progress !== 'object' || s.progress === null) return null;
    return { ...emptyState(), ...s, version: 2 };
  } catch {
    return null;
  }
}
