import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { HttpError } from "@/lib/http";
import { DAILY_SCAN_LIMIT, type ScanIngredient, type ScanRecord } from "@/lib/scan";
import type { SkinProfile } from "@/lib/skinProfile";

// Every query filters by a user id taken from the verified session. Never pass
// an id that came from the request body.

let client: NeonQueryFunction<false, false> | undefined;

function db() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set.");
    throw new HttpError(503, "The database is not configured on this deployment.", "NOT_CONFIGURED");
  }
  return (client ??= neon(url));
}

export async function getProfile(userId: string): Promise<SkinProfile | null> {
  const rows = await db()`
    SELECT name, skin_type, skin_shade, skin_goals, barrier_health, climate, allergies
    FROM public.users_profiles
    WHERE user_id = ${userId}`;
  return (rows[0] as SkinProfile | undefined) ?? null;
}

export async function saveProfile(userId: string, p: SkinProfile) {
  await db()`
    INSERT INTO public.users_profiles
      (user_id, name, skin_type, skin_shade, skin_goals, barrier_health, climate, allergies)
    VALUES
      (${userId}, ${p.name}, ${p.skin_type}, ${p.skin_shade}, ${p.skin_goals}, ${p.barrier_health}, ${p.climate}, ${p.allergies})
    ON CONFLICT (user_id) DO UPDATE SET
      name = EXCLUDED.name,
      skin_type = EXCLUDED.skin_type,
      skin_shade = EXCLUDED.skin_shade,
      skin_goals = EXCLUDED.skin_goals,
      barrier_health = EXCLUDED.barrier_health,
      climate = EXCLUDED.climate,
      allergies = EXCLUDED.allergies,
      updated_at = now()`;
}

export async function listScans(userId: string): Promise<ScanRecord[]> {
  const rows = await db()`
    SELECT id, product_name, compatibility_status, reasoning, ingredients, scanned_at
    FROM public.scans
    WHERE user_id = ${userId}
    ORDER BY scanned_at DESC
    LIMIT 500`;
  return rows as ScanRecord[];
}

export async function saveScan(
  userId: string,
  scan: { product_name: string; compatibility_status: string; reasoning: string; ingredients: ScanIngredient[] }
): Promise<ScanRecord> {
  const rows = await db()`
    INSERT INTO public.scans (user_id, product_name, compatibility_status, reasoning, ingredients)
    VALUES (${userId}, ${scan.product_name}, ${scan.compatibility_status}, ${scan.reasoning}, ${JSON.stringify(scan.ingredients)}::jsonb)
    RETURNING id, product_name, compatibility_status, reasoning, ingredients, scanned_at`;
  return rows[0] as ScanRecord;
}

export async function clearScans(userId: string) {
  await db()`DELETE FROM public.scans WHERE user_id = ${userId}`;
}

// Neon's managed service has no self-service delete endpoint. Sessions, sign-in
// credentials, profile, scans and usage all cascade from this one row.
export async function deleteAccount(userId: string) {
  await db()`DELETE FROM neon_auth."user" WHERE id = ${userId}`;
}

// Scans given back after an outage still count as attempts. This cap stops a
// script from hammering the AI providers while they are failing.
const DAILY_ATTEMPT_LIMIT = DAILY_SCAN_LIMIT * 3;

export interface ReservedScan {
  usageDate: string;
  remaining: number;
}

// Takes one scan from today's allowance, or returns null when it is used up.
// It is a single statement, so parallel requests cannot slip past the limit.
export async function reserveScan(userId: string): Promise<ReservedScan | null> {
  const rows = await db()`
    INSERT INTO public.scan_usage AS u (user_id, usage_date, scan_count, attempt_count)
    VALUES (${userId}, (now() AT TIME ZONE 'utc')::date, 1, 1)
    ON CONFLICT (user_id, usage_date) DO UPDATE SET
      scan_count = u.scan_count + 1,
      attempt_count = u.attempt_count + 1
    WHERE u.scan_count < ${DAILY_SCAN_LIMIT} AND u.attempt_count < ${DAILY_ATTEMPT_LIMIT}
    RETURNING usage_date::text AS usage_date, scan_count`;
  if (!rows[0]) return null;
  return { usageDate: rows[0].usage_date, remaining: DAILY_SCAN_LIMIT - rows[0].scan_count };
}

// Gives a reserved scan back when no provider could answer.
export async function releaseScan(userId: string, usageDate: string) {
  await db()`
    UPDATE public.scan_usage SET scan_count = scan_count - 1
    WHERE user_id = ${userId} AND usage_date = ${usageDate}::date AND scan_count > 0`;
}
