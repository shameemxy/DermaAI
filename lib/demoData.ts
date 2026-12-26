// Sample data for the public /demo page. Every product is fictional and every
// verdict is hand-written: nothing here comes from Gemini or a database.
import type { ScanResult } from "@/components/ScanResultCard";

export type DemoFit = "Good match" | "Use with caution" | "Conflict";

export interface DemoProfile {
  id: "asha" | "rohan";
  name: string;
  skin_type: string;
  skin_shade: string;
  barrier_health: string;
  climate: string;
  skin_goals: string[];
  allergies: string[];
}

export interface DemoProduct {
  id: string;
  product_name: string;
  ingredients: string;
  results: Record<DemoProfile["id"], { fit: DemoFit; scan: ScanResult }>;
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
  },
];

function verdict(
  product_name: string,
  fit: DemoFit,
  reasoning: string
): { fit: DemoFit; scan: ScanResult } {
  return {
    fit,
    scan: {
      product_name,
      // The real API only returns these two statuses; "Use with caution" is a demo label.
      compatibility_status: fit === "Conflict" ? "Not Compatible" : "Compatible",
      reasoning,
      scanned_at: "2026-01-01T00:00:00.000Z",
    },
  };
}

const CREAM = "Quillmere Barrier Cream";
const TONER = "Fernbright Clarifying Toner";
const SERUM = "Tidewell Glow Serum";
const GEL = "Northpetal Water Gel";

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "cream",
    product_name: CREAM,
    ingredients:
      "Aqua, Glycerin, Petrolatum, Squalane, Cetearyl Alcohol, Ceramide NP, Cholesterol, Panthenol, Phenoxyethanol",
    results: {
      asha: verdict(
        CREAM,
        "Good match",
        "Ceramides, cholesterol, glycerin and petrolatum are commonly used to support a compromised barrier and limit water loss in cold, dry air. No listed ingredient matches your flagged sensitivities."
      ),
      rohan: verdict(
        CREAM,
        "Use with caution",
        "No flagged sensitivity is listed, but this rich, petrolatum-based cream may feel heavy on oily skin in a hot, humid climate. Consider a thin layer on dry areas only and watch for congestion."
      ),
    },
  },
  {
    id: "toner",
    product_name: TONER,
    ingredients:
      "Aqua, Alcohol Denat., Glycerin, Salicylic Acid, Niacinamide, Zinc PCA",
    results: {
      asha: verdict(
        TONER,
        "Conflict",
        "Salicylic acid and denatured alcohol can sting and further dry a compromised barrier. This works against your goals of calming redness and improving hydration."
      ),
      rohan: verdict(
        TONER,
        "Good match",
        "Salicylic acid is widely used for breakout-prone, oily skin, and niacinamide may help with the look of uneven tone. Introduce it gradually, patch test first and use daily sunscreen."
      ),
    },
  },
  {
    id: "serum",
    product_name: SERUM,
    ingredients:
      "Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Prunus Amygdalus Dulcis (Sweet Almond) Oil, Parfum, Limonene, Phenoxyethanol",
    results: {
      asha: verdict(
        SERUM,
        "Conflict",
        "Parfum is a fragrance blend and limonene is a fragrance compound, which matches your fragrance sensitivity. Avoid this product even though it also contains hydrating ingredients."
      ),
      rohan: verdict(
        SERUM,
        "Conflict",
        "Sweet almond oil matches your nut oil and botanical sensitivity. Avoid this product even though niacinamide could otherwise suit your goals."
      ),
    },
  },
  {
    id: "gel",
    product_name: GEL,
    ingredients:
      "Aqua, Glycerin, Butylene Glycol, Niacinamide, Sodium Hyaluronate, Panthenol, Carbomer, Phenoxyethanol",
    results: {
      asha: verdict(
        GEL,
        "Use with caution",
        "The humectants and panthenol support hydration, though niacinamide can tingle on a compromised barrier. Patch test first, and in cold, dry air consider sealing it with a richer cream."
      ),
      rohan: verdict(
        GEL,
        "Good match",
        "This light, water-based formula suits oily skin in humid weather, and niacinamide may help with the look of blemish marks. No listed ingredient matches your flagged sensitivities."
      ),
    },
  },
];
