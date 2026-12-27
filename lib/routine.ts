// Checks a product against the others the user already uses.
import { lookUp, type Active } from "@/lib/ingredients";
import type { ScanIngredient } from "@/lib/scan";

export interface RoutineProduct {
  product_name: string;
  ingredients: ScanIngredient[];
}

export interface RoutineConflict {
  product: string;
  pair: string;
  advice: string;
}

const ACTIVE_NAMES: Record<Active, string> = {
  retinoid: "a retinoid",
  aha: "an AHA",
  bha: "a BHA",
  "benzoyl peroxide": "benzoyl peroxide",
  "vitamin c": "vitamin C",
};

const CONFLICTS: [Active, Active, string][] = [
  ["retinoid", "retinoid", "Two retinoids in one routine make dryness and peeling more likely. Use one."],
  ["retinoid", "aha", "Together they can leave skin dry and sore. Use them on different nights."],
  ["retinoid", "bha", "Together they can leave skin dry and sore. Use them on different nights."],
  ["retinoid", "benzoyl peroxide", "Both are drying. Use one in the morning and the other at night."],
  ["aha", "aha", "Two exfoliating products can wear down the barrier. Use one, or alternate days."],
  ["aha", "bha", "Two exfoliating products can wear down the barrier. Use one, or alternate days."],
  ["bha", "bha", "Two exfoliating products can wear down the barrier. Use one, or alternate days."],
  ["benzoyl peroxide", "vitamin c", "Benzoyl peroxide can break down vitamin C. Use them at different times of day."],
];

const activesIn = (ingredients: ScanIngredient[]) =>
  new Set(ingredients.map((item) => lookUp(item).active).filter((active) => active !== undefined));

export function findConflicts(ingredients: ScanIngredient[], routine: RoutineProduct[]): RoutineConflict[] {
  const mine = activesIn(ingredients);
  return routine.flatMap((product) => {
    const theirs = activesIn(product.ingredients);
    for (const [a, b, advice] of CONFLICTS) {
      const found = mine.has(a) && theirs.has(b) ? [a, b] : mine.has(b) && theirs.has(a) ? [b, a] : null;
      if (found) {
        const [here, there] = found as [Active, Active];
        return [{ product: product.product_name, pair: `This has ${ACTIVE_NAMES[here]} and ${product.product_name} has ${ACTIVE_NAMES[there]}.`, advice }];
      }
    }
    return [];
  });
}
