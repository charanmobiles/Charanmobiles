import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

const LoginInput = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;

function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/**
 * POST /api/owner/login
 * Body: { username: "Charanmobiles", password: "..." }
 *
 * The real password check happens inside Supabase Auth
 * (supabase.auth.signInWithPassword), which stores only a salted
 * hash. This route's job is just: (1) map the public username to
 * the internal auth email, entirely server-side, and (2) rate-limit
 * + log attempts. The password is never compared in this codebase.
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = LoginInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { username, password } = parsed.data;
  const ip = getClientIp(req);
  const userAgent = req.headers.get("user-agent") || "unknown";

  const admin = createAdminClient();

  // ---- Rate limit: count failed attempts from this IP in the last window ----
  const since = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString();
  const { count } = await admin
    .from("security_logs")
    .select("id", { count: "exact", head: true })
    .eq("event_type", "LOGIN_FAILED")
    .eq("ip_address", ip)
    .gte("created_at", since);

  if ((count ?? 0) >= MAX_ATTEMPTS) {
    await admin.from("security_logs").insert({
      event_type: "LOGIN_LOCKED",
      ip_address: ip,
      user_agent: userAgent,
      attempt_count: count ?? MAX_ATTEMPTS,
    });
    return NextResponse.json(
      { error: `Too many failed attempts. Try again after ${WINDOW_MINUTES} minutes.` },
      { status: 429 }
    );
  }

  // ---- Resolve username -> internal auth email (service role only) ----
  const { data: profile } = await admin
    .from("profiles")
    .select("auth_email")
    .ilike("username", username)
    .maybeSingle();

  if (!profile?.auth_email) {
    await admin.from("security_logs").insert({
      event_type: "LOGIN_FAILED",
      ip_address: ip,
      user_agent: userAgent,
      attempt_count: (count ?? 0) + 1,
    });
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }

  // ---- Real authentication, via the regular (RLS-respecting) client ----
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: profile.auth_email,
    password,
  });

  if (error || !data.session) {
    await admin.from("security_logs").insert({
      event_type: "LOGIN_FAILED",
      ip_address: ip,
      user_agent: userAgent,
      attempt_count: (count ?? 0) + 1,
    });
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }

  await admin.from("security_logs").insert({
    event_type: "LOGIN_SUCCESS",
    ip_address: ip,
    user_agent: userAgent,
    attempt_count: 0,
  });

  return NextResponse.json({ success: true });
}
