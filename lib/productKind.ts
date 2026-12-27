// What a product is, read from its name. Only used for labels.
const KINDS: [RegExp, string][] = [
  [/\b(spf ?\d*|sun ?(screen|block|cream)|anthelios)\b/i, "Sunscreen"],
  [/\b(cleanser|cleansing|face ?wash|micellar)\b/i, "Cleanser"],
  [/\b(exfoliant|exfoliating|peel|peeling|bha|aha)\b/i, "Exfoliant"],
  [/\b(toner|mist)\b/i, "Toner"],
  [/\bessence\b/i, "Essence"],
  [/\b(retinol|retinal|retinoid)\b/i, "Night treatment"],
  [/\b(serum|ampoule|drops|niacinamide|vitamin c|\d+ ?%)/i, "Serum"],
  [/\bmask\b/i, "Mask"],
  [/\b(moisturi[sz]er|moisturi[sz]ing|cream|creme|crème|lotion|gel|balm|butter)\b/i, "Moisturiser"],
  [/\boil\b/i, "Face oil"],
];

export const kindOf = (productName: string) => KINDS.find(([pattern]) => pattern.test(productName))?.[1] ?? "Skincare";
