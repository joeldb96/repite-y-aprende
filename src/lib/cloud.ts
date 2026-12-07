import { supabase } from './supabase';
import type { AppState, Settings } from './types';

export type CloudRow = { state: Partial<AppState>; settings: Partial<Settings>; updated_at: string };

/** Lee el progreso del usuario en la nube (RLS garantiza que solo ve el suyo). */
export async function pullCloud(userId: string): Promise<CloudRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('progress')
    .select('state, settings, updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as CloudRow | null) ?? null;
}

/** Guarda (crea o actualiza) el progreso del usuario. */
export async function pushCloud(userId: string, state: AppState, settings: Settings): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('progress')
    .upsert({ user_id: userId, state, settings, updated_at: new Date().toISOString() });
  if (error) throw error;
}
