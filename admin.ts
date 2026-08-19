import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * ADMIN CLIENT — SERVER ONLY.
 *
 * Uses SUPABASE_SERVICE_ROLE_KEY, which bypasses Row Level Security.
 * The `server-only` import above makes Next.js throw a build error if
 * any Client Component ever tries to import this file, so the key
 * can never end up in browser JavaScript.
 *
 * Use this ONLY inside:
 *  - Route Handlers (src/app/api/**\/route.ts)
 *  - Server Actions
 * and only after you've verified the caller is the owner/admin via
 * the regular server client (see server.ts) — this client does not
 * check permissions for you.
 */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
