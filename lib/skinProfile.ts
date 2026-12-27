// Skin profile options shared by the wizard and the server. The server accepts
// only these values, so nothing a user types can reach the analysis prompt here.
import { z } from "zod";

export const SKIN_TYPES = [
  { id: "Oily", title: "Oily", desc: "Prone to shine, enlarged pores, and excess sebum production." },
  { id: "Dry", title: "Dry", desc: "Feels tight, flaky, or dehydrated with reduced natural oils." },
  { id: "Combo", title: "Combination", desc: "Oily T-zone (forehead/nose) with dry or normal cheeks." },
  { id: "Normal", title: "Normal", desc: "Well-balanced hydration levels with minimal sensitivity." },
  { id: "Sensitive", title: "Sensitive", desc: "Easily irritated, reactive to active ingredients or fragrance." },
] as const;

export const SKIN_SHADES = [
  { id: "Fair", title: "Fair / Light", color: "#F7E2D6", border: "#E5C8B8" },
  { id: "Medium", title: "Medium / Sand", color: "#E0B388", border: "#C99A6E" },
  { id: "Olive", title: "Olive / Tan", color: "#C68E5D", border: "#AD7646" },
  { id: "Deep", title: "Deep / Bronze", color: "#794E32", border: "#5E3921" },
] as const;

export const SKIN_GOALS = [
  "Clearing Breakouts & Acne",
  "Anti-Aging & Fine Lines",
  "Fading Hyperpigmentation",
  "Calming Redness & Rosacea",
  "Enhancing Glow & Hydration",
] as const;

export const BARRIER_HEALTH = [
  { id: "Resilient", title: "Resilient", desc: "Can handle strong actives and exfoliants well." },
  { id: "Normal", title: "Normal", desc: "Reacts normally, occasional mild stinging with new harsh products." },
  { id: "Compromised", title: "Compromised", desc: "Currently feels tight, stinging, or peeling. Needs extreme gentle care." },
] as const;

export const CLIMATES = [
  { id: "Hot & Humid", title: "Hot & Humid", desc: "High moisture in the air, prone to sweating." },
  { id: "Cold & Dry", title: "Cold & Dry", desc: "Low humidity, indoor heating, strips skin moisture." },
  { id: "Moderate", title: "Moderate / Balanced", desc: "Mild, balanced environment." },
  { id: "Polluted", title: "High Urban Pollution", desc: "City environment, needs heavy antioxidant protection." },
] as const;

export const ALLERGY_OPTIONS = [
  "Synthetic Fragrance",
  "Essential Oils",
  "Parabens & Preservatives",
  "Sulfates (SLS/SLES)",
  "Salicylic Acid (BHA)",
  "Glycolic Acid (AHA)",
  "Retinoids / Retinol",
  "Benzoyl Peroxide",
  "Denatured Alcohol",
  "Silicones (Dimethicone)",
  "Niacinamide",
  "Nut Oils & Botanicals",
  "Chemical UV Filters",
  "Lanolin",
] as const;

export const MAX_NAME_CHARS = 80;

const ids = <T extends string>(options: readonly { id: T }[]) => options.map((option) => option.id);
const unique = <T>(values: T[]) => Array.from(new Set(values));

export const skinProfileSchema = z.object({
  name: z.string().trim().min(1).max(MAX_NAME_CHARS),
  skin_type: z.enum(ids(SKIN_TYPES)),
  skin_shade: z.enum(ids(SKIN_SHADES)),
  skin_goals: z.array(z.enum(SKIN_GOALS)).max(SKIN_GOALS.length).transform(unique),
  barrier_health: z.enum(ids(BARRIER_HEALTH)),
  climate: z.enum(ids(CLIMATES)),
  allergies: z.array(z.enum(ALLERGY_OPTIONS)).max(ALLERGY_OPTIONS.length).transform(unique),
});

export type SkinProfile = z.infer<typeof skinProfileSchema>;
