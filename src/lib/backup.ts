import type { Visit } from '@/core';

import { isSupabaseConfigured } from './supabase';
import { uploadVisits } from './visitSync';

/**
 * Backs up visits if the user opted in. Never throws — returns an error
 * message for the UI instead, because a failed backup must not break import.
 */
export async function backupVisitsIfEnabled(
  visits: readonly Visit[],
  enabled: boolean,
): Promise<{ attempted: boolean; error?: string }> {
  if (!enabled || !isSupabaseConfigured) return { attempted: false };
  try {
    await uploadVisits(visits);
    return { attempted: true };
  } catch (e) {
    return { attempted: true, error: e instanceof Error ? e.message : String(e) };
  }
}
