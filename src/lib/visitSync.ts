import type { Visit } from '@/core';

import { ensureSession, supabase } from './supabase';

/** ~11 m precision is plenty for visits and keeps less detail in the cloud. */
const round = (n: number) => Math.round(n * 1e4) / 1e4;

/** Upload derived visits (never photos or raw photo points). Idempotent. */
export async function uploadVisits(visits: readonly Visit[]): Promise<number> {
  if (!supabase || visits.length === 0) return 0;
  const userId = await ensureSession();
  const rows = visits.map((v) => ({
    user_id: userId,
    client_id: v.id,
    latitude: round(v.latitude),
    longitude: round(v.longitude),
    start_time: v.startTime ?? null,
    end_time: v.endTime ?? null,
    place_id: v.placeId ?? null,
    neighborhood: v.neighborhood ?? null,
    photo_count: v.photoCount ?? null,
    source: v.source,
    confidence: v.confidence,
  }));

  const BATCH = 500;
  for (let i = 0; i < rows.length; i += BATCH) {
    const { error } = await supabase
      .from('visits')
      .upsert(rows.slice(i, i + BATCH), { onConflict: 'user_id,client_id' });
    if (error) throw error;
  }
  return rows.length;
}

/** Deletes everything this user has in the cloud. */
export async function deleteRemoteData(): Promise<void> {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  const visits = await supabase.from('visits').delete().eq('user_id', userId);
  if (visits.error) throw visits.error;
  const prefs = await supabase.from('preferences').delete().eq('user_id', userId);
  if (prefs.error) throw prefs.error;
  await supabase.auth.signOut();
}
