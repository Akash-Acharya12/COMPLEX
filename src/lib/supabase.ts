import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SvasthaState } from '@/types/svastha';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return cachedClient;
}

/**
 * Optional Supabase persistence adapter.
 * Expects a `svastha_workspaces` table `(id text primary key, state jsonb, updated_at timestamptz)`
 * if configured; cleanly falls back to localStorage if unconfigured or table is absent.
 */
export async function syncStateToSupabase(
  workspaceId: string,
  state: SvasthaState
): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client || !state.supabaseSyncEnabled) return false;
  try {
    const { error } = await client.from('svastha_workspaces').upsert(
      {
        id: workspaceId,
        state,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    return !error;
  } catch {
    return false;
  }
}
