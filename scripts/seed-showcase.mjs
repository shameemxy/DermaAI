// Fills one demo account with a skin persona and eight checked products.
//
//   node --env-file=.env.local scripts/seed-showcase.mjs
//
// Safe to run again: it only adds or refreshes rows that belong to the showcase
// account, and moves their dates so the history always ends today. It never
// deletes anything. The first run creates the account through Neon Auth, which
// stores a hashed password, and needs SHOWCASE_PASSWORD to be set.
//
// The ingredient lists follow the published labels. Formulas change by country
// and over time, so the bottle in your hand is always the better source.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const EMAIL = process.env.SHOWCASE_EMAIL ?? "showcase@dermaai.local";
const PERSONA = {
  name: "Meera",
  skin_type: "Combo",
  skin_shade: "Olive",
  skin_goals: ["Clearing Breakouts & Acne", "Fading Hyperpigmentation", "Enhancing Glow & Hydration"],
  barrier_health: "Normal",
  climate: "Hot & Humid",
  allergies: ["Synthetic Fragrance", "Denatured Alcohol"],
};

const { DATABASE_URL, NEON_AUTH_BASE_URL, SHOWCASE_PASSWORD } = process.env;
if (!DATABASE_URL || !NEON_AUTH_BASE_URL) throw new Error("DATABASE_URL and NEON_AUTH_BASE_URL must be set.");

const sql = neon(DATABASE_URL);
const products = JSON.parse(readFileSync(new URL("./showcase-products.json", import.meta.url), "utf8"));

const findUser = async () => (await sql`SELECT id FROM neon_auth."user" WHERE email = ${EMAIL}`)[0]?.id;

async function createUser() {
  if (!SHOWCASE_PASSWORD) throw new Error(`${EMAIL} does not exist yet. Set SHOWCASE_PASSWORD to create it.`);
  const response = await fetch(`${NEON_AUTH_BASE_URL.replace(/\/$/, "")}/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost:3011" },
    body: JSON.stringify({ email: EMAIL, password: SHOWCASE_PASSWORD, name: PERSONA.name }),
  });
  if (!response.ok) throw new Error(`Neon Auth refused the sign-up (HTTP ${response.status}).`);
  // The address has no inbox, so the emailed code can never be entered.
  await sql`UPDATE neon_auth."user" SET "emailVerified" = true WHERE email = ${EMAIL}`;
  return findUser();
}

/** The same product always gets the same id, so a second run updates it. */
function idFor(userId, slug) {
  const hex = createHash("sha256").update(`showcase:${userId}:${slug}`).digest("hex");
  return [hex.slice(0, 8), hex.slice(8, 12), `4${hex.slice(13, 16)}`, `8${hex.slice(17, 20)}`, hex.slice(20, 32)].join("-");
}

/** `daysAgo` at `time` on this computer's clock, moved back if that is still to come. */
function checkedAt({ daysAgo, time }, minutesBack) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return new Date(Math.min(date.getTime(), Date.now() - minutesBack * 60_000)).toISOString();
}

const existing = await findUser();
const userId = existing ?? (await createUser());

await sql`
  INSERT INTO public.users_profiles (user_id, name, skin_type, skin_shade, skin_goals, barrier_health, climate, allergies)
  VALUES (${userId}, ${PERSONA.name}, ${PERSONA.skin_type}, ${PERSONA.skin_shade}, ${PERSONA.skin_goals}, ${PERSONA.barrier_health}, ${PERSONA.climate}, ${PERSONA.allergies})
  ON CONFLICT (user_id) DO UPDATE SET
    name = EXCLUDED.name, skin_type = EXCLUDED.skin_type, skin_shade = EXCLUDED.skin_shade, skin_goals = EXCLUDED.skin_goals,
    barrier_health = EXCLUDED.barrier_health, climate = EXCLUDED.climate, allergies = EXCLUDED.allergies, updated_at = now()`;

const today = products.filter((product) => product.daysAgo === 0);
for (const product of products) {
  const ingredients = product.ingredients.map(([name, category]) => ({ name, category }));
  const minutesBack = product.daysAgo === 0 ? 8 * (today.length - today.indexOf(product)) : 0;
  await sql`
    INSERT INTO public.scans (id, user_id, product_name, compatibility_status, reasoning, ingredients, scanned_at)
    VALUES (${idFor(userId, product.slug)}, ${userId}, ${product.name}, ${product.status}, ${product.reasoning}, ${JSON.stringify(ingredients)}::jsonb, ${checkedAt(product, minutesBack)})
    ON CONFLICT (id) DO UPDATE SET
      product_name = EXCLUDED.product_name, compatibility_status = EXCLUDED.compatibility_status, reasoning = EXCLUDED.reasoning,
      ingredients = EXCLUDED.ingredients, scanned_at = EXCLUDED.scanned_at
    WHERE scans.user_id = EXCLUDED.user_id`;
}

// Today's products count against today's allowance, as real checks would.
await sql`
  INSERT INTO public.scan_usage (user_id, usage_date, scan_count, attempt_count)
  VALUES (${userId}, (now() AT TIME ZONE 'utc')::date, ${today.length}, ${today.length})
  ON CONFLICT (user_id, usage_date) DO NOTHING`;

const [{ count }] = await sql`SELECT count(*)::int AS count FROM public.scans WHERE user_id = ${userId}`;
console.log(`${existing ? "Refreshed" : "Created"} ${EMAIL}: persona saved, ${count} scans in history.`);
