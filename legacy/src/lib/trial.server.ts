// Free-trial quota helpers. The raw IP is never stored — only a salted hash.
export const TRIAL_LIMITS = { analysis: 1, question: 3 } as const;
export type TrialKind = keyof typeof TRIAL_LIMITS;

export function clientIp(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function hashIp(ip: string): Promise<string> {
  const salt = process.env["LOVABLE_CRON_SECRET"] ?? process.env["SUPABASE_URL"] ?? "uap-trial";
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as import("@supabase/supabase-js").SupabaseClient;
}

const OWNER_EMAIL = "benchapmanDA@gmail.com".toLowerCase();

/** True when the request carries a valid session for the project owner — trial limits don't apply. */
export async function isOwnerRequest(headers: Headers): Promise<boolean> {
  const token = headers.get("authorization")?.replace(/^bearer\s+/i, "").trim();
  if (!token) return false;
  try {
    const db = await admin();
    const { data, error } = await db.auth.getUser(token);
    return !error && data.user?.email?.toLowerCase() === OWNER_EMAIL;
  } catch {
    return false;
  }
}

/** Reserves one use. Returns the new count, or -1 when the limit is reached. */
export async function consumeTrial(ipHash: string, kind: TrialKind): Promise<number> {
  const db = await admin();
  const { data, error } = await db.rpc("trial_consume", { _ip_hash: ipHash, _kind: kind, _limit: TRIAL_LIMITS[kind] });
  if (error) throw new Error("The free trial is unavailable right now. Please try again shortly.");
  return data as number;
}

export async function refundTrial(ipHash: string, kind: TrialKind): Promise<void> {
  const db = await admin();
  await db.rpc("trial_refund", { _ip_hash: ipHash, _kind: kind });
}

export async function trialRemaining(ipHash: string): Promise<Record<TrialKind, number>> {
  const db = await admin();
  const { data } = await db.rpc("trial_status", { _ip_hash: ipHash });
  const used: Record<string, number> = {};
  for (const row of (data ?? []) as Array<{ kind: string; count: number }>) used[row.kind] = row.count;
  return {
    analysis: Math.max(0, TRIAL_LIMITS.analysis - (used["analysis"] ?? 0)),
    question: Math.max(0, TRIAL_LIMITS.question - (used["question"] ?? 0)),
  };
}
