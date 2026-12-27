import { judge, lookUp, type Concern, type IngredientFacts } from "@/lib/ingredients";
import type { ScanIngredient, ScanResult } from "@/lib/scan";
import type { SkinProfile } from "@/lib/skinProfile";

export type Fit = "match" | "care" | "conflict";

export const FIT_LABELS: Record<Fit, string> = {
  match: "Good match",
  care: "Use with care",
  conflict: "Not a match",
};

export const fitOf = (scan: Pick<ScanResult, "compatibility_status">): Fit =>
  scan.compatibility_status === "Compatible" ? "match" : "conflict";

export const CONCERN_LABELS: Record<Concern, string> = { fine: "Clear", watch: "Watch", avoid: "Avoid", unknown: "No notes" };

/** One ingredient, read for one person. */
export interface Reading {
  name: string;
  facts: IngredientFacts;
  concern: Concern;
  reason: string;
  /** Often used for one of this person's goals. */
  helps: boolean;
}

export const readAll = (ingredients: ScanIngredient[], profile: SkinProfile): Reading[] =>
  ingredients.map((item) => {
    const facts = lookUp(item);
    return {
      name: item.name,
      facts,
      ...judge(facts, profile),
      helps: facts.helps?.some((goal) => profile.skin_goals.includes(goal)) ?? false,
    };
  });

export const countOf = (readings: Reading[], concern: Concern) => readings.filter((item) => item.concern === concern).length;

const POINTS: Record<Concern, number> = { fine: 0.9, unknown: 0.7, watch: 0.4, avoid: 0 };
const VERDICT_WEIGHT: Record<Fit, number> = { match: 1, care: 0.75, conflict: 0.4 };

/**
 * Compatibility score out of 100, or `null` when no ingredients were read.
 * It is the average of the ingredient points, weighted by the verdict, so a
 * product that is not a match can never score well. The About page explains it.
 */
export function scoreOf(readings: Reading[], fit: Fit): number | null {
  if (readings.length === 0) return null;
  const points = readings.map((item) => (item.concern === "fine" && item.helps ? 1 : POINTS[item.concern]));
  return Math.round((100 * VERDICT_WEIGHT[fit] * points.reduce((sum, value) => sum + value, 0)) / points.length);
}
