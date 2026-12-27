// Skin profile options shared by the wizard and the server. The server accepts
// only these values, so nothing a user types can reach the analysis prompt here.
import { z } from "zod";

export const SKIN_TYPES = [
  { id: "Oily", title: "Oily", desc: "Shiny by midday, with visible pores." },
  { id: "Dry", title: "Dry", desc: "Tight, rough or flaky." },
  { id: "Combo", title: "Combination", desc: "Oily forehead and nose, with normal or dry cheeks." },
  { id: "Normal", title: "Normal", desc: "Neither oily nor dry, and rarely reacts." },
  { id: "Sensitive", title: "Sensitive", desc: "Often red, itchy or stinging after new products." },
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
  { id: "Resilient", title: "Resilient", desc: "Handles strong acids and retinol without trouble." },
  { id: "Normal", title: "Normal", desc: "Now and then a new, strong product stings a little." },
  { id: "Compromised", title: "Compromised", desc: "Feels tight, stings or peels at the moment." },
] as const;

export const CLIMATES = [
  { id: "Hot & Humid", title: "Hot and humid", desc: "Sticky air. You sweat easily." },
  { id: "Cold & Dry", title: "Cold and dry", desc: "Low humidity or indoor heating that dries skin out." },
  { id: "Moderate", title: "Mild", desc: "Neither very humid nor very dry." },
  { id: "Polluted", title: "Polluted city air", desc: "Heavy traffic or smog on most days." },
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

// Goals and avoid-list entries are stored exactly as written above, so only the
// way they are shown changes: "Salicylic Acid (BHA)" reads "Salicylic acid (BHA)".
export const sentenceCase = (text: string) => text.replace(/ [A-Z](?=[a-z])/g, (letter) => letter.toLowerCase());
export const midSentence = (text: string) => sentenceCase(text).replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());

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
