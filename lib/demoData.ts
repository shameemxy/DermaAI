// Sample data for the public /demo page. Every product is fictional and every
// result is written by hand: nothing here comes from the analysis service or a database.
import type { ScanIngredient } from "@/lib/scan";
import type { SkinProfile } from "@/lib/skinProfile";
import type { Fit } from "@/lib/verdict";

export interface DemoProfile extends SkinProfile {
  id: "asha" | "rohan";
  summary: string;
  /** Products already in this person's routine. */
  routine: string[];
}

export interface DemoProduct {
  id: string;
  product_name: string;
  /** One word for the product tiles. */
  short: string;
  ingredients: ScanIngredient[];
  results: Record<DemoProfile["id"], { fit: Fit; reasoning: string }>;
}

export const DEMO_PROFILES: DemoProfile[] = [
  {
    id: "asha",
    name: "Asha",
    skin_type: "Dry",
    skin_shade: "Medium",
    barrier_health: "Compromised",
    climate: "Cold & Dry",
    skin_goals: ["Calming Redness & Rosacea", "Enhancing Glow & Hydration"],
    allergies: ["Synthetic Fragrance", "Essential Oils"],
    summary: "Dry skin with a damaged barrier, in a cold, dry city. Avoids fragrance.",
    routine: ["cream"],
  },
  {
    id: "rohan",
    name: "Rohan",
    skin_type: "Oily",
    skin_shade: "Olive",
    barrier_health: "Resilient",
    climate: "Hot & Humid",
    skin_goals: ["Clearing Breakouts & Acne", "Fading Hyperpigmentation"],
    allergies: ["Nut Oils & Botanicals"],
    summary: "Oily, breakout-prone skin in a hot, humid city. Avoids nut oils and plant extracts.",
    routine: ["retinol"],
  },
];

const list = (names: string): ScanIngredient[] => names.split(", ").map((name) => ({ name, category: "Other" }));

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "cream",
    product_name: "Quillmere Barrier Cream",
    short: "Cream",
    ingredients: list(
      "Aqua, Glycerin, Petrolatum, Squalane, Cetearyl Alcohol, Ceramide NP, Cholesterol, Panthenol, Phenoxyethanol"
    ),
    results: {
      asha: {
        fit: "match",
        reasoning:
          "Ceramides, cholesterol, glycerin and petrolatum are commonly used to support a compromised barrier and limit water loss in cold, dry air. No listed ingredient matches your flagged sensitivities.",
      },
      rohan: {
        fit: "care",
        reasoning:
          "No flagged sensitivity is listed, but this rich, petrolatum-based cream may feel heavy on oily skin in a hot, humid climate. Consider a thin layer on dry areas only and watch for congestion.",
      },
    },
  },
  {
    id: "toner",
    product_name: "Fernbright Clarifying Toner",
    short: "Toner",
    ingredients: list(
      "Aqua, Alcohol Denat., Glycerin, Salicylic Acid, Niacinamide, Zinc PCA"
    ),
    results: {
      asha: {
        fit: "conflict",
        reasoning:
          "Salicylic acid and denatured alcohol can sting and further dry a compromised barrier. This works against your goals of calming redness and improving hydration.",
      },
      rohan: {
        fit: "match",
        reasoning:
          "Salicylic acid is widely used for breakout-prone, oily skin, and niacinamide may help with the look of uneven tone. Introduce it gradually, patch test first and use daily sunscreen.",
      },
    },
  },
  {
    id: "serum",
    product_name: "Tidewell Glow Serum",
    short: "Serum",
    ingredients: list(
      "Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Prunus Amygdalus Dulcis (Sweet Almond) Oil, Isopropyl Myristate, Parfum, Limonene, Phenoxyethanol"
    ),
    results: {
      asha: {
        fit: "conflict",
        reasoning:
          "Parfum is a fragrance blend and limonene is a fragrance compound, which matches your fragrance sensitivity. Avoid this product even though it also contains hydrating ingredients.",
      },
      rohan: {
        fit: "conflict",
        reasoning:
          "Sweet almond oil matches your nut oil and botanical sensitivity. Avoid this product even though niacinamide could otherwise suit your goals.",
      },
    },
  },
  {
    id: "gel",
    product_name: "Northpetal Water Gel",
    short: "Gel",
    ingredients: list(
      "Aqua, Glycerin, Butylene Glycol, Niacinamide, Sodium Hyaluronate, Panthenol, Carbomer, Phenoxyethanol"
    ),
    results: {
      asha: {
        fit: "care",
        reasoning:
          "The humectants and panthenol support hydration, though niacinamide can tingle on a compromised barrier. Patch test first, and in cold, dry air consider sealing it with a richer cream.",
      },
      rohan: {
        fit: "match",
        reasoning:
          "This light, water-based formula suits oily skin in humid weather, and niacinamide may help with the look of blemish marks. No listed ingredient matches your flagged sensitivities.",
      },
    },
  },
  {
    id: "retinol",
    product_name: "Duskfern Retinol Night Serum",
    short: "Retinol",
    ingredients: list("Aqua, Squalane, Retinol, Glycerin, Tocopherol, Ceramide NP, Phenoxyethanol"),
    results: {
      asha: {
        fit: "conflict",
        reasoning:
          "Retinol often causes dryness and peeling, which a compromised barrier does not handle well. Repair the barrier first, then introduce it slowly.",
      },
      rohan: {
        fit: "match",
        reasoning:
          "Retinol is widely used for breakouts and uneven tone, and this base is light enough for oily skin. Use it at night, start slowly and wear sunscreen in the day.",
      },
    },
  },
];
