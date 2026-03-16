import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _admin: SupabaseClient | null = null;

function getSupabaseAdmin(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Prefer the dedicated service-role key; fall back to the anon key if only
  // one key is provided in .env (common during local development).
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (_admin && supabaseUrl && serviceRoleKey) return _admin;
  if (supabaseUrl && serviceRoleKey) {
    _admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });
    return _admin;
  }
  return createClient(
    "https://placeholder.supabase.co",
    "placeholder-key",
    { auth: { persistSession: false } }
  );
}

/** Server-only Supabase client with service role (bypasses RLS). Use in API routes and server components. */
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    return (getSupabaseAdmin() as unknown as Record<string, unknown>)[prop as string];
  },
});
