// Ingredient reference behind the ingredient cards. It runs in the browser, so
// opening a card costs no scan and never waits for the network.
//
// Pore-clogging and irritation grades (0 to 5) are copied from Table I of
// J. E. Fulton Jr., "Comedogenicity and irritancy of commonly used ingredients
// in skin care products", J. Soc. Cosmet. Chem. 40, 321-333 (1989).
// `null` means the study did not test that ingredient. Never fill a gap with a guess.
import type { ScanIngredient } from "@/lib/scan";
import { midSentence, type SkinProfile } from "@/lib/skinProfile";

export type Grade = number | readonly [low: number, high: number] | null;
export type Active = "retinoid" | "aha" | "bha" | "benzoyl peroxide" | "vitamin c";
type Avoid = SkinProfile["allergies"][number];
type Goal = SkinProfile["skin_goals"][number];

interface Extra {
  /** The name used in the study, when it differs from the label name. */
  testedAs?: string;
  active?: Active;
  avoid?: Avoid[];
  helps?: Goal[];
  /** Commonly stings a damaged or reactive barrier. */
  stings?: boolean;
  /** Heavy film that can feel uncomfortable in heat. */
  heavy?: boolean;
}

export interface IngredientFacts extends Extra {
  role: string;
  pore: Grade;
  irritation: Grade;
  note: string;
}

const ACNE: Goal = "Clearing Breakouts & Acne";
const AGE: Goal = "Anti-Aging & Fine Lines";
const TONE: Goal = "Fading Hyperpigmentation";
const RED: Goal = "Calming Redness & Rosacea";
const GLOW: Goal = "Enhancing Glow & Hydration";

const NUTS: Avoid = "Nut Oils & Botanicals";
const PRESERVATIVES: Avoid = "Parabens & Preservatives";
const FRAGRANCE: Avoid[] = ["Synthetic Fragrance", "Essential Oils"];
const UV: Avoid = "Chemical UV Filters";

type Entry = [names: string, role: string, pore: Grade, irritation: Grade, note: string, extra?: Extra];

const ENTRIES: Entry[] = [
  // Water and humectants
  ["Water|Aqua|Eau|Purified Water|Deionized Water|Distilled Water|Aqua Water|Water Aqua Eau", "Solvent", null, null, "The base the other ingredients are dissolved in."],
  ["Glycerin|Glycerol|Glycerine|Vegetable Glycerin", "Humectant", 0, 0, "Pulls water into the top layer of skin and holds it there. One of the most dependable moisturisers.", { helps: [GLOW] }],
  ["Butylene Glycol|1,3-Butylene Glycol", "Humectant", 1, 0, "Holds water and helps other ingredients spread evenly.", { helps: [GLOW] }],
  ["Propylene Glycol", "Humectant", 0, 0, "Holds water and helps other ingredients sink in. In high amounts it can sting broken skin."],
  ["Hexylene Glycol", "Humectant", [0, 2], [0, 1], "Thins a formula and helps it spread."],
  ["Pentylene Glycol|1,2-Pentanediol", "Humectant", null, null, "Holds water and helps keep a product free of microbes."],
  ["Propanediol|1,3-Propanediol", "Humectant", null, null, "A light humectant, often used in place of propylene glycol."],
  ["1,2-Hexanediol", "Humectant", null, null, "Holds a little water and helps preservatives work."],
  ["Sorbitol", "Humectant", 0, 0, "A sugar alcohol that holds water at the skin's surface."],
  ["Sodium Hyaluronate|Hyaluronic Acid|Hydrolyzed Hyaluronic Acid", "Humectant", 0, 0, "Holds a large amount of water at the surface. In very dry air, seal it with a cream.", { testedAs: "sodium hyaluronate", helps: [GLOW] }],
  ["Sodium PCA", "Humectant", 0, 0, "Part of skin's own moisture mix. Attracts water.", { helps: [GLOW] }],
  ["Panthenol|D-Panthenol|Provitamin B5", "Humectant", 0, 0, "Softens skin and supports a barrier that needs repair.", { helps: [RED, GLOW] }],
  ["Urea", "Humectant", null, null, "Holds water at low strength and loosens rough skin at higher strength. Can sting cracked skin.", { helps: [GLOW], stings: true }],
  ["Betaine", "Humectant", null, null, "A gentle humectant that makes cleansers and serums feel softer."],
  ["Allantoin", "Skin conditioning", 0, 0, "Softens and calms. Common in products for reactive skin.", { helps: [RED] }],

  // Actives
  ["Niacinamide|Nicotinamide|Vitamin B3", "Vitamin", null, null, "A form of vitamin B3 used for oil control, uneven tone and barrier support. Some people feel warmth or tingling at high strength.", { avoid: ["Niacinamide"], helps: [TONE, ACNE, GLOW] }],
  ["Salicylic Acid|Beta Hydroxy Acid|BHA", "Exfoliating acid (BHA)", null, null, "Dissolves in oil, so it can clear inside a pore. Can dry or sting.", { active: "bha", avoid: ["Salicylic Acid (BHA)"], helps: [ACNE], stings: true }],
  ["Glycolic Acid", "Exfoliating acid (AHA)", null, null, "Loosens dead cells at the surface. The smallest AHA, so it is also the most likely to sting. Use sunscreen with it.", { active: "aha", avoid: ["Glycolic Acid (AHA)"], helps: [TONE, AGE, GLOW], stings: true }],
  ["Lactic Acid", "Exfoliating acid (AHA)", null, null, "A milder AHA that exfoliates and also holds some water. Use sunscreen with it.", { active: "aha", avoid: ["Glycolic Acid (AHA)"], helps: [TONE, GLOW], stings: true }],
  ["Mandelic Acid", "Exfoliating acid (AHA)", null, null, "A larger, slower AHA, usually gentler than glycolic acid. Use sunscreen with it.", { active: "aha", avoid: ["Glycolic Acid (AHA)"], helps: [TONE, ACNE], stings: true }],
  ["Gluconolactone", "Exfoliating acid (PHA)", null, null, "A large, mild acid that exfoliates slowly and holds water.", { helps: [GLOW] }],
  ["Azelaic Acid", "Active", null, null, "Used for breakouts, redness and dark marks. Itching or tingling is common at first.", { helps: [ACNE, RED, TONE], stings: true }],
  ["Retinol", "Retinoid", null, null, "A form of vitamin A that speeds up skin renewal. Dryness and peeling are common early on. Usually avoided in pregnancy.", { active: "retinoid", avoid: ["Retinoids / Retinol"], helps: [AGE, ACNE], stings: true }],
  ["Retinal|Retinaldehyde", "Retinoid", null, null, "A stronger relative of retinol. Start slowly, at night. Usually avoided in pregnancy.", { active: "retinoid", avoid: ["Retinoids / Retinol"], helps: [AGE, ACNE], stings: true }],
  ["Retinyl Palmitate|Vitamin A Palmitate", "Retinoid", [1, 3], [1, 3], "A mild form of vitamin A. The study found its effect depends on where the raw material came from.", { testedAs: "vitamin A palmitate", active: "retinoid", avoid: ["Retinoids / Retinol"], helps: [AGE] }],
  ["Adapalene", "Retinoid", null, null, "An acne medicine from the vitamin A family. Dryness and peeling are common early on. Usually avoided in pregnancy.", { active: "retinoid", avoid: ["Retinoids / Retinol"], helps: [ACNE], stings: true }],
  ["Bakuchiol", "Antioxidant", null, null, "A plant compound sold as a gentler option for fine lines.", { helps: [AGE] }],
  ["Benzoyl Peroxide", "Antimicrobial", null, null, "Kills acne bacteria. Drying, and it bleaches towels and pillowcases.", { active: "benzoyl peroxide", avoid: ["Benzoyl Peroxide"], helps: [ACNE], stings: true }],
  ["Sulfur|Precipitated Sulfur|Colloidal Sulfur", "Antimicrobial", 0, 0, "An older acne ingredient that dries oily areas.", { testedAs: "precipitated sulfur", helps: [ACNE] }],
  ["Ascorbic Acid|L-Ascorbic Acid|Vitamin C", "Antioxidant", null, null, "The pure form of vitamin C, used for brightness and dark marks. It is acidic, so it can sting.", { active: "vitamin c", helps: [TONE, AGE, GLOW], stings: true }],
  ["Ascorbyl Palmitate", "Antioxidant", 2, 0, "A form of vitamin C that dissolves in oil. Often there to protect the formula itself."],
  ["Sodium Ascorbyl Phosphate|Magnesium Ascorbyl Phosphate|Ascorbyl Glucoside|3-O-Ethyl Ascorbic Acid", "Antioxidant", null, null, "A stable, gentler form of vitamin C.", { helps: [TONE, GLOW] }],
  ["Tranexamic Acid", "Active", null, null, "Used to fade dark patches.", { helps: [TONE] }],
  ["Alpha-Arbutin|Alpha Arbutin|Arbutin", "Active", null, null, "Used to fade dark marks.", { helps: [TONE] }],
  ["Zinc PCA", "Skin conditioning", null, null, "Used to reduce shine on oily skin.", { helps: [ACNE] }],
  ["Caffeine", "Skin conditioning", null, null, "Used for puffiness, mostly around the eyes. The effect is short-lived."],

  // Vitamins, barrier lipids and plant extracts
  ["Tocopherol|Vitamin E|Mixed Tocopherols", "Antioxidant", [0, 3], [0, 3], "Vitamin E. Protects oils from going off. The study found its effect depends on where the raw material came from."],
  ["Tocopheryl Acetate|Vitamin E Acetate", "Antioxidant", 0, 0, "A stable form of vitamin E."],
  ["Cholesterol", "Barrier lipid", 0, 0, "One of the fats that make up skin's own barrier.", { helps: [RED, GLOW] }],
  ["Centella Asiatica Extract|Centella Asiatica|Madecassoside|Asiaticoside|Cica", "Botanical extract", null, null, "A calming plant extract, common in products for redness.", { avoid: [NUTS], helps: [RED] }],
  ["Chamomile Extract|Chamomilla Recutita Extract|Chamomilla Recutita Flower Extract|Matricaria Recutita Extract", "Botanical extract", 0, 0, "A calming plant extract. Related to ragweed, which matters if you have that allergy.", { testedAs: "chamomile extract", avoid: [NUTS], helps: [RED] }],
  ["Aloe Barbadensis Leaf Juice|Aloe Vera|Aloe Barbadensis Leaf Extract|Aloe Vera Gel", "Botanical extract", null, null, "A cooling plant gel, mostly water.", { avoid: [NUTS], helps: [RED, GLOW] }],
  ["Camellia Sinensis Leaf Extract|Green Tea Extract|Green Tea", "Botanical extract", null, null, "Green tea. Used as an antioxidant.", { avoid: [NUTS], helps: [RED] }],

  // Oils, butters and waxes
  ["Squalane", "Emollient", 1, 0, "A light, stable oil close to one skin makes itself.", { helps: [GLOW] }],
  ["Petrolatum|Petroleum Jelly|White Petrolatum", "Occlusive", null, null, "Forms a film that stops water leaving the skin. Very low allergy risk, but it feels heavy.", { heavy: true, helps: [RED] }],
  ["Mineral Oil|Paraffinum Liquidum|Liquid Paraffin", "Occlusive", [0, 2], 0, "Seals in water. The result depends on how well the oil is refined.", { heavy: true }],
  ["Dimethicone|Polydimethylsiloxane", "Silicone", 1, 0, "A silicone that smooths the surface and slows water loss.", { avoid: ["Silicones (Dimethicone)"] }],
  ["Cyclomethicone|Cyclopentasiloxane|Cyclohexasiloxane", "Silicone", 0, 0, "A light silicone that helps a product glide, then evaporates.", { testedAs: "cyclomethicone", avoid: ["Silicones (Dimethicone)"] }],
  ["Lanolin|Anhydrous Lanolin|Lanolin Oil", "Emollient", [0, 1], 0, "A wax from sheep's wool. Very softening, though some people are allergic to it.", { avoid: ["Lanolin"], heavy: true }],
  ["Lanolin Alcohol", "Emollient", [0, 2], 0, "Made from lanolin and used to thicken creams. A known cause of allergy in some people.", { avoid: ["Lanolin"] }],
  ["Beeswax|Cera Alba", "Wax", [0, 2], 0, "Thickens balms and forms a protective film."],
  ["Candelilla Wax|Euphorbia Cerifera Wax|Candelilla Cera", "Wax", 1, 0, "A plant wax that gives balms their firmness."],
  ["Carnauba Wax|Copernicia Cerifera Wax|Cera Carnauba", "Wax", 1, 0, "A hard plant wax used in balms and mascara."],
  ["Jojoba Oil|Simmondsia Chinensis Seed Oil|Simmondsia Chinensis Oil", "Emollient", [0, 2], 0, "A liquid wax that behaves like skin's own oil.", { avoid: [NUTS] }],
  ["Cocoa Butter|Theobroma Cacao Seed Butter|Theobroma Cacao Butter", "Emollient", 4, 0, "A rich butter that softens dry areas. One of the higher pore-clogging scores in the study.", { avoid: [NUTS], heavy: true }],
  ["Coconut Oil|Cocos Nucifera Oil|Coconut Butter", "Emollient", 4, 0, "A rich, solid oil. One of the higher pore-clogging scores in the study.", { testedAs: "coconut butter", avoid: [NUTS], heavy: true }],
  ["Shea Butter|Butyrospermum Parkii Butter|Butyrospermum Parkii", "Emollient", null, null, "A rich butter that softens and slows water loss.", { avoid: [NUTS], heavy: true, helps: [GLOW] }],
  ["Sweet Almond Oil|Prunus Amygdalus Dulcis Oil|Almond Oil|Prunus Dulcis Oil", "Emollient", [1, 2], 0, "A softening nut oil. The refined version scored lower.", { testedAs: "almond oil", avoid: [NUTS] }],
  ["Olive Oil|Olea Europaea Fruit Oil|Olea Europaea Oil", "Emollient", [1, 2], 0, "A rich plant oil. The refined version scored lower.", { avoid: [NUTS] }],
  ["Avocado Oil|Persea Gratissima Oil", "Emollient", [2, 3], 0, "A rich plant oil for dry skin. The refined version scored lower.", { avoid: [NUTS] }],
  ["Sunflower Oil|Helianthus Annuus Seed Oil|Helianthus Annuus Oil", "Emollient", 0, 0, "A light oil rich in linoleic acid.", { avoid: [NUTS] }],
  ["Safflower Oil|Carthamus Tinctorius Seed Oil", "Emollient", 0, 0, "A light oil rich in linoleic acid.", { avoid: [NUTS] }],
  ["Soybean Oil|Glycine Soja Oil", "Emollient", 3, 0, "A softening plant oil.", { avoid: [NUTS] }],
  ["Sesame Oil|Sesamum Indicum Seed Oil", "Emollient", [1, 3], 0, "A softening seed oil. The refined version scored much lower.", { avoid: [NUTS] }],
  ["Apricot Kernel Oil|Prunus Armeniaca Kernel Oil", "Emollient", [1, 2], 0, "A light plant oil. The refined version scored lower.", { avoid: [NUTS] }],
  ["Evening Primrose Oil|Oenothera Biennis Oil", "Emollient", 3, 2, "A plant oil used for dry, itchy skin.", { avoid: [NUTS] }],
  ["Peanut Oil|Arachis Hypogaea Oil", "Emollient", 2, 0, "A nut oil. Avoid it if you have a peanut allergy.", { avoid: [NUTS] }],
  ["Castor Oil|Ricinus Communis Seed Oil|Ricinus Communis Oil", "Emollient", 1, 0, "A thick oil used in lip products and cleansing oils.", { avoid: [NUTS] }],
  ["Argan Oil|Argania Spinosa Kernel Oil", "Emollient", null, null, "A light nut oil used on skin and hair.", { avoid: [NUTS] }],
  ["Rosehip Oil|Rosa Canina Fruit Oil|Rosa Canina Seed Oil", "Emollient", null, null, "A light seed oil that absorbs quickly.", { avoid: [NUTS] }],

  // Fatty alcohols, acids and esters
  ["Cetyl Alcohol", "Emollient", 2, 2, "A waxy fatty alcohol that thickens creams. It is not the drying kind of alcohol."],
  ["Cetearyl Alcohol", "Emollient", 2, 1, "A waxy fatty alcohol that makes creams feel rich. It is not the drying kind of alcohol."],
  ["Stearyl Alcohol", "Emollient", 2, 2, "A waxy fatty alcohol that thickens creams. It is not the drying kind of alcohol."],
  ["Myristyl Alcohol", "Emollient", 2, 4, "A fatty alcohol that softens and thickens. It scored high for irritation in the study."],
  ["Oleyl Alcohol", "Emollient", 4, 2, "A liquid fatty alcohol that softens skin."],
  ["Lauric Acid", "Fatty acid", 4, 1, "A fatty acid from coconut. Common in soaps."],
  ["Myristic Acid", "Fatty acid", 3, 0, "A fatty acid that gives cleansers their foam."],
  ["Palmitic Acid", "Fatty acid", 2, 0, "A fatty acid that also occurs in skin."],
  ["Stearic Acid", "Fatty acid", [2, 3], 0, "A fatty acid that thickens creams."],
  ["Caprylic/Capric Triglyceride|Caprylic Capric Triglyceride|Capric Caprylic Triglyceride", "Emollient", 1, 1, "A light, dry-feeling oil made from coconut.", { testedAs: "glyceryl tricaprylate/caprate" }],
  ["Isopropyl Myristate", "Emollient", 5, 3, "Makes a formula feel light and helps it sink in. It has the top pore-clogging score in the study."],
  ["Isopropyl Palmitate", "Emollient", 4, 1, "Makes creams spread easily."],
  ["Isopropyl Isostearate", "Emollient", 5, 0, "Makes creams spread easily. It has the top pore-clogging score in the study."],
  ["Ethylhexyl Palmitate|Octyl Palmitate", "Emollient", 4, 0, "A silky oil substitute found in make-up and sunscreen."],
  ["Myristyl Myristate", "Emollient", 5, 2, "Gives creams a velvety feel. It has the top pore-clogging score in the study."],
  ["Isostearyl Isostearate", "Emollient", 4, 1, "A rich ester used in lipstick and creams."],
  ["Butyl Stearate", "Emollient", 3, 0, "Helps a product spread."],
  ["Decyl Oleate", "Emollient", 3, 0, "Helps a product spread and softens skin."],

  // Emulsifiers and cleansing agents
  ["Glyceryl Stearate", "Emulsifier", 1, 0, "Keeps oil and water mixed.", { testedAs: "glyceryl stearate NSE" }],
  ["Glyceryl Stearate SE", "Emulsifier", 3, 2, "Keeps oil and water mixed. This version contains added soap, and it scored higher than the plain one."],
  ["PEG-100 Stearate", "Emulsifier", 0, 0, "Keeps oil and water mixed."],
  ["Ceteareth-20", "Emulsifier", 2, 3, "Keeps oil and water mixed. The study found more irritation than for most emulsifiers."],
  ["Laureth-4", "Emulsifier", 5, 4, "Breaks up oil. It has some of the highest scores in the study."],
  ["Laureth-23", "Emulsifier", 3, 0, "Breaks up oil in cleansers."],
  ["Steareth-2", "Emulsifier", 2, 2, "Keeps oil and water mixed."],
  ["Steareth-20", "Emulsifier", 2, 1, "Keeps oil and water mixed."],
  ["Polysorbate 20", "Emulsifier", 0, 0, "Helps fragrance and oils dissolve in water."],
  ["Polysorbate 80", "Emulsifier", 0, 0, "Helps oils dissolve in water."],
  ["Sorbitan Oleate", "Emulsifier", 3, 0, "Keeps oil and water mixed."],
  ["Sorbitan Stearate", "Emulsifier", 0, 1, "Keeps oil and water mixed."],
  ["Sodium Lauryl Sulfate|SLS|Sodium Dodecyl Sulfate", "Cleansing agent", null, null, "A strong foaming cleanser. It strips oil and is a well-known irritant.", { avoid: ["Sulfates (SLS/SLES)"], stings: true }],
  ["Sodium Laureth Sulfate|SLES|Sodium Lauryl Ether Sulfate", "Cleansing agent", null, null, "A foaming cleanser, milder than SLS but still drying for some.", { avoid: ["Sulfates (SLS/SLES)"], stings: true }],
  ["Cocamidopropyl Betaine", "Cleansing agent", null, null, "A mild foaming cleanser made from coconut. An occasional cause of allergy."],
  ["Sodium Cocoyl Isethionate", "Cleansing agent", null, null, "A creamy, mild cleanser."],
  ["Decyl Glucoside|Coco-Glucoside|Lauryl Glucoside", "Cleansing agent", null, null, "A mild cleanser made from sugar and coconut."],

  // Thickeners, powders and pigments
  ["Carbomer|Carbomer 940", "Thickener", 1, 0, "Turns water into a gel.", { testedAs: "carbomer 940" }],
  ["Xanthan Gum", "Thickener", null, null, "A natural gum that thickens water."],
  ["Hydroxypropylcellulose", "Thickener", 1, 0, "Thickens a product."],
  ["Magnesium Aluminum Silicate", "Thickener", 0, 0, "A clay that thickens a product and absorbs oil."],
  ["Kaolin", "Clay", 0, 0, "A soft clay that absorbs oil."],
  ["Bentonite", "Clay", 0, 0, "A clay that absorbs oil. Drying if left on too long."],
  ["Talc", "Powder", 1, 0, "Absorbs moisture and gives slip."],
  ["Iron Oxides|CI 77491|CI 77492|CI 77499", "Colorant", 0, 0, "Mineral pigments used for skin tones."],

  // Preservatives and formula helpers
  ["Phenoxyethanol", "Preservative", null, null, "Stops bacteria and mould growing in the product.", { avoid: [PRESERVATIVES] }],
  ["Ethylhexylglycerin", "Preservative helper", null, null, "Helps preservatives work and softens skin.", { avoid: [PRESERVATIVES] }],
  ["Methylparaben", "Preservative", 0, 0, "Stops bacteria and mould growing in the product.", { avoid: [PRESERVATIVES] }],
  ["Propylparaben", "Preservative", 0, 0, "Stops mould growing in the product.", { avoid: [PRESERVATIVES] }],
  ["Sodium Benzoate", "Preservative", null, null, "A mild preservative that is also used in food.", { avoid: [PRESERVATIVES] }],
  ["Potassium Sorbate", "Preservative", null, null, "A mild preservative that is also used in food.", { avoid: [PRESERVATIVES] }],
  ["Benzyl Alcohol", "Preservative", null, null, "A preservative with a light scent. Can cause allergy in some people.", { avoid: [PRESERVATIVES, ...FRAGRANCE] }],
  ["Methylisothiazolinone|Methylchloroisothiazolinone", "Preservative", null, null, "A strong preservative and a well-known cause of contact allergy.", { avoid: [PRESERVATIVES], stings: true }],
  ["Caprylyl Glycol", "Preservative helper", null, null, "Softens skin and helps preservatives work."],
  ["Triethanolamine|TEA", "pH adjuster", 2, 0, "Balances the acidity of a formula."],
  ["Citric Acid", "pH adjuster", null, null, "Usually present in a tiny amount to balance acidity, not to exfoliate."],
  ["Sodium Hydroxide", "pH adjuster", null, null, "A tiny amount balances acidity. None of it is left in its harsh form."],
  ["Disodium EDTA|Tetrasodium EDTA", "Stabiliser", null, null, "Binds metals in the water so the product lasts longer."],
  ["Alcohol Denat.|Alcohol Denat|Denatured Alcohol|SD Alcohol 40|SD Alcohol", "Solvent", 0, 0, "Dries quickly and feels light. The study found no irritation, but large amounts can dry skin and sting a damaged barrier.", { testedAs: "SD alcohol 40", avoid: ["Denatured Alcohol"], stings: true }],
  ["Isopropyl Alcohol", "Solvent", 0, 0, "A fast-drying alcohol. The study found no irritation, but large amounts can dry skin.", { avoid: ["Denatured Alcohol"], stings: true }],

  // Fragrance
  ["Fragrance|Parfum|Perfume|Aroma|Parfum Fragrance", "Fragrance", null, null, "A blend of scent ingredients that the label does not have to list one by one. A common cause of cosmetic allergy.", { avoid: ["Synthetic Fragrance"], stings: true }],
  ["Limonene|Linalool|Citronellol|Geraniol|Citral|Eugenol|Coumarin|Hexyl Cinnamal|Benzyl Salicylate|Alpha-Isomethyl Ionone|Farnesol", "Fragrance", null, null, "A single scent ingredient, also found in essential oils. Listed by name because some people are allergic to it.", { avoid: FRAGRANCE, stings: true }],

  // Sunscreen filters
  ["Zinc Oxide|CI 77947", "Mineral UV filter", 1, 0, "A mineral filter that covers UVA and UVB. Gentle on reactive skin.", { helps: [RED] }],
  ["Titanium Dioxide|CI 77891", "Mineral UV filter", 0, 0, "A mineral filter that is also used as a white pigment."],
  ["Ethylhexyl Methoxycinnamate|Octinoxate|Octyl Methoxycinnamate", "Chemical UV filter", 0, 0, "Absorbs UVB light.", { testedAs: "octyl methoxycinnamate", avoid: [UV] }],
  ["Benzophenone-3|Oxybenzone", "Chemical UV filter", 0, 0, "Absorbs UV light. A known cause of sun allergy in some people.", { testedAs: "oxybenzone", avoid: [UV] }],
  ["Ethylhexyl Salicylate|Octisalate|Octyl Salicylate", "Chemical UV filter", 0, 0, "Absorbs UVB light.", { testedAs: "octyl salicylate", avoid: [UV] }],
  ["Butyl Methoxydibenzoylmethane|Avobenzone", "Chemical UV filter", null, null, "Absorbs UVA light.", { avoid: [UV] }],
  ["Octocrylene", "Chemical UV filter", null, null, "Absorbs UVB light and steadies other filters.", { avoid: [UV] }],
  ["Homosalate", "Chemical UV filter", null, null, "Absorbs UVB light.", { avoid: [UV] }],

  // Common in finished products
  ["Ethoxydiglycol", "Solvent", 0, 0, "Dissolves actives and helps them spread evenly.", { testedAs: "diethylene glycol monoethyl ether" }],
  ["Dimethyl Isosorbide", "Solvent", null, null, "Dissolves actives and helps them sink in."],
  ["Methylpropanediol", "Solvent", null, null, "A light solvent that also holds some water."],
  ["Ethyl Hexanediol", "Solvent", null, null, "Helps the other ingredients dissolve."],
  ["Triethyl Citrate", "Solvent", null, null, "Dissolves sunscreen filters and fragrance."],
  ["Diisopropyl Sebacate", "Emollient", null, null, "A dry-feeling ester that keeps sunscreen filters dissolved."],
  ["Octyldodecanol", "Emollient", null, null, "An oily liquid that softens skin and helps a cream spread."],
  ["Paraffin", "Occlusive", null, null, "A wax that gives creams body and slows water loss.", { heavy: true }],
  ["Microcrystalline Wax|Cera Microcristallina", "Occlusive", null, null, "A soft wax that thickens creams and slows water loss.", { heavy: true }],
  ["Lecithin", "Emulsifier", null, null, "A fat that also occurs in skin. Keeps oil and water mixed."],
  ["Phytosphingosine", "Barrier lipid", null, null, "A building block of ceramides, the fats in skin's own barrier.", { helps: [RED, GLOW] }],
  ["Snail Secretion Filtrate|Snail Mucin", "Humectant", null, null, "Filtered snail mucin. Holds water and leaves skin feeling supple.", { helps: [GLOW] }],
  ["Centella Asiatica Leaf Water", "Botanical water", null, null, "Water from centella leaves, used in place of plain water. Common in calming products.", { avoid: [NUTS], helps: [RED] }],
  ["Acetyl Glucosamine", "Skin conditioning", null, null, "A sugar that skin uses to make hyaluronic acid. Used for uneven tone.", { helps: [TONE, GLOW] }],
  ["Arginine", "Amino acid", null, null, "An amino acid that holds water and balances acidity."],
  ["Cholecalciferol", "Vitamin", null, null, "Vitamin D3, used in small amounts to condition skin."],
  ["Cocamidopropyl Hydroxysultaine", "Cleansing agent", null, null, "A mild foaming cleanser made from coconut."],
  ["Sodium Lauroyl Sarcosinate", "Cleansing agent", null, null, "A mild foaming cleanser that rinses clean. It is not a sulfate."],
  ["Sodium Methyl Cocoyl Taurate", "Cleansing agent", null, null, "A mild, creamy cleanser made from coconut."],
  ["Sodium Lauroyl Lactylate", "Emulsifier", null, null, "Keeps oil and water mixed. Often paired with ceramides."],
  ["Behentrimonium Methosulfate", "Emulsifier", null, null, "Keeps oil and water mixed and feels soft. Despite the name, it is not a sulfate cleanser."],
  ["Isoceteth-20", "Emulsifier", null, null, "Helps oils dissolve in water."],
  ["Hydroxyethylcellulose", "Thickener", null, null, "Thickens water into a light gel."],
  ["Tamarindus Indica Seed Gum|Sclerotium Gum|Pullulan|Acacia Senegal Gum|Carrageenan", "Thickener", null, null, "A natural gum that gives a serum its texture and leaves a light film."],
  ["Sodium Polyacrylate|Acrylates/C10-30 Alkyl Acrylate Crosspolymer|C12-22 Alkyl Acrylate/Hydroxyethylacrylate Copolymer", "Thickener", null, null, "A polymer that thickens the product or helps it form an even film."],
  ["Silica", "Powder", null, null, "A fine powder that absorbs oil and gives a matte feel."],
  ["Perlite", "Powder", null, null, "A mineral powder that absorbs oil."],
  ["Magnesium Stearate", "Powder", 1, 0, "Helps a cream hold together and feel smooth."],
  ["Aluminum Stearates|Aluminum Stearate", "Stabiliser", null, null, "Thickens the oily part of a cream."],
  ["Magnesium Sulfate|Sodium Chloride|Calcium Gluconate", "Stabiliser", null, null, "A mineral salt that steadies the texture."],
  ["Sodium Gluconate|Trisodium Ethylenediamine Disuccinate", "Stabiliser", null, null, "Binds metals in the water so the product lasts longer."],
  ["Potassium Phosphate|Dipotassium Phosphate", "pH adjuster", null, null, "Keeps the acidity steady."],
  ["Chlorphenesin", "Preservative", null, null, "Stops bacteria and mould growing in the product.", { avoid: [PRESERVATIVES] }],
  ["Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine|Tinosorb S", "Chemical UV filter", null, null, "Absorbs UVA and UVB light, and keeps other filters stable.", { avoid: [UV] }],
  ["Ethylhexyl Triazone|Uvinul T 150", "Chemical UV filter", null, null, "Absorbs UVB light.", { avoid: [UV] }],
  ["Diethylamino Hydroxybenzoyl Hexyl Benzoate|Uvinul A Plus", "Chemical UV filter", null, null, "Absorbs UVA light and is stable in the sun.", { avoid: [UV] }],
  ["Drometrizole Trisiloxane|Mexoryl XL|Terephthalylidene Dicamphor Sulfonic Acid|Mexoryl SX", "Chemical UV filter", null, null, "Absorbs UVA light.", { avoid: [UV] }],
  ["Methoxypropylamino Cyclohexenylidene Ethoxyethylcyanoacetate|Mexoryl 400", "Chemical UV filter", null, null, "Absorbs the longest UVA rays, which most older filters miss.", { avoid: [UV] }],
];

// Families that turn up under many names. Checked only after an exact name.
const FAMILIES: [pattern: RegExp, role: string, note: string, extra?: Extra][] = [
  [/\bparaben\b|paraben$/, "Preservative", "Stops bacteria and mould growing in the product.", { avoid: [PRESERVATIVES] }],
  [/ceramide/, "Barrier lipid", "One of the fats that make up skin's own barrier. Helps it hold water.", { helps: [RED, GLOW] }],
  [/peptide/, "Peptide", "A short chain of amino acids, used for firmness.", { helps: [AGE] }],
  [/retin(ol|al|yl|oate)|tretinoin/, "Retinoid", "Part of the vitamin A family. Dryness is common early on. Usually avoided in pregnancy.", { active: "retinoid", avoid: ["Retinoids / Retinol"], helps: [AGE], stings: true }],
  [/laur(yl|eth) sulfate|myreth sulfate|coco sulfate/, "Cleansing agent", "A foaming cleanser that can be drying.", { avoid: ["Sulfates (SLS/SLES)"], stings: true }],
  [/lanolin/, "Emollient", "Made from lanolin, a wax from sheep's wool.", { avoid: ["Lanolin"] }],
  [/(methicone|methiconol|siloxane|siloxysilicate)\b/, "Silicone", "A silicone that smooths the surface.", { avoid: ["Silicones (Dimethicone)"] }],
  [/(lavandula|lavender|melaleuca|tea tree|mentha|peppermint|eucalyptus|citrus|lemon|orange|bergamot|rosmarinus|rosemary|cymbopogon|pelargonium|cananga|ylang).*\boil\b/, "Essential oil", "A concentrated scented plant oil. Can irritate or cause allergy.", { avoid: ["Essential Oils", NUTS], stings: true }],
  [/^(peg|ppg|polyglyceryl)\b/, "Emulsifier", "Keeps oil and water mixed."],
  [/\b(oil|butter)\b/, "Emollient", "A plant or animal oil that softens skin.", { avoid: [NUTS] }],
  [/\b(extract|leaf juice|flower water|hydrosol|ferment)\b/, "Botanical extract", "A plant extract. The effect depends on the plant and the amount used.", { avoid: [NUTS] }],
];

// Used when only the function of the ingredient is known.
const CATEGORY_NOTES: Record<string, string> = {
  Solvent: "Dissolves the other ingredients.",
  Humectant: "Attracts water to the skin.",
  Emollient: "Softens and smooths the surface.",
  Occlusive: "Forms a film that slows water loss.",
  Surfactant: "Lifts away oil and dirt.",
  Emulsifier: "Keeps oil and water mixed.",
  Thickener: "Gives the product its texture.",
  Preservative: "Stops bacteria and mould growing in the product.",
  Fragrance: "Adds scent. A common cause of cosmetic allergy.",
  Exfoliant: "Loosens dead cells at the surface.",
  Retinoid: "Part of the vitamin A family. Speeds up skin renewal.",
  Antioxidant: "Protects skin or the product from oxidation.",
  Vitamin: "A vitamin, or something skin turns into one.",
  "Peptide or Protein": "Used for firmness or softness.",
  "Botanical Extract": "Comes from a plant. The effect depends on the plant and the amount.",
  "UV Filter": "Protects skin from sunlight.",
  Antimicrobial: "Limits bacteria or yeast.",
  Colorant: "Adds colour.",
  "pH Adjuster": "Balances the acidity of the formula.",
};

const CATEGORY_AVOID: Record<string, Avoid[]> = {
  Preservative: [PRESERVATIVES],
  Fragrance: ["Synthetic Fragrance"],
  Retinoid: ["Retinoids / Retinol"],
  "Botanical Extract": [NUTS],
};

const normalize = (name: string) =>
  name
    .toLowerCase()
    .replace(/[*†‡]/g, "")
    .replace(/\d+(\.\d+)?\s*%/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const BY_NAME = new Map<string, IngredientFacts>();
for (const [names, role, pore, irritation, note, extra] of ENTRIES) {
  for (const name of names.split("|")) BY_NAME.set(normalize(name), { role, pore, irritation, note, ...extra });
}

/** "Prunus Amygdalus Dulcis (Sweet Almond) Oil" can be looked up several ways. */
function spellings(name: string): string[] {
  const inside = [...name.matchAll(/\(([^)]*)\)/g)].map((match) => match[1]);
  const outside = name.replace(/\([^)]*\)/g, " ");
  const suffix = /\b(oil|butter|extract|wax)\b/i.exec(outside)?.[0] ?? "";
  return [name, outside, ...inside.flatMap((text) => [`${text} ${suffix}`, text]), ...name.split("/")].map(normalize).filter(Boolean);
}

export function lookUp(ingredient: ScanIngredient): IngredientFacts & { known: boolean } {
  for (const spelling of spellings(ingredient.name)) {
    const facts = BY_NAME.get(spelling);
    if (facts) return { ...facts, known: true };
  }
  const plain = normalize(ingredient.name);
  const family = FAMILIES.find(([pattern]) => pattern.test(plain));
  if (family) return { role: family[1], pore: null, irritation: null, note: family[2], ...family[3], known: true };
  return {
    role: ingredient.category === "Other" ? "Other" : ingredient.category,
    pore: null,
    irritation: null,
    note: CATEGORY_NOTES[ingredient.category] ?? "Not in our reference yet.",
    avoid: CATEGORY_AVOID[ingredient.category],
    known: false,
  };
}

/** A range counts by its middle, so "0 to 3" is not treated like a 3. */
export const typical = (grade: Grade) => (grade === null ? 0 : typeof grade === "number" ? grade : (grade[0] + grade[1]) / 2);
export const HIGH = 2.5;

export type Concern = "avoid" | "watch" | "fine" | "unknown";

const SKIN_WORDS: Record<SkinProfile["skin_type"], string> = {
  Oily: "oily",
  Dry: "dry",
  Combo: "combination",
  Normal: "normal",
  Sensitive: "sensitive",
};

/** What one ingredient means for one person. Fixed rules, so it always gives the same answer. */
export function judge(facts: IngredientFacts & { known: boolean }, profile: SkinProfile): { concern: Concern; reason: string } {
  const avoided = facts.avoid?.find((item) => profile.allergies.includes(item));
  if (avoided) return { concern: "avoid", reason: `You avoid ${midSentence(avoided)}, and this ingredient is in that group.` };

  const reactive = profile.barrier_health === "Compromised" || profile.skin_type === "Sensitive";
  if (reactive && (facts.stings || typical(facts.irritation) >= 2)) {
    const why = profile.barrier_health === "Compromised" ? "Your barrier is compromised" : "Your skin is sensitive";
    return { concern: "watch", reason: `${why}, so this is more likely to sting. Patch test before using it on your face.` };
  }

  const clogs = profile.skin_type === "Oily" || profile.skin_type === "Combo" || profile.skin_goals.includes(ACNE);
  if (clogs && typical(facts.pore) >= HIGH) {
    const why = profile.skin_goals.includes(ACNE) ? "You want to clear breakouts" : `You have ${SKIN_WORDS[profile.skin_type]} skin`;
    return { concern: "watch", reason: `${why}, so a high pore-clogging score matters more for you.` };
  }
  if (typical(facts.irritation) >= HIGH) return { concern: "watch", reason: "It scored high for irritation. Patch test first." };
  if (facts.heavy && clogs && profile.climate === "Hot & Humid") {
    return { concern: "watch", reason: `It can feel heavy on ${SKIN_WORDS[profile.skin_type]} skin in hot, humid weather.` };
  }

  // Silence is not a green light: say so when there is nothing to go on.
  if (!facts.known) return { concern: "unknown", reason: "We don't have notes on this one, so we can't say how it suits you." };

  const goal = facts.helps?.find((item) => profile.skin_goals.includes(item));
  if (goal) return { concern: "fine", reason: `Often used for ${midSentence(goal)}, which is one of your goals.` };
  return { concern: "fine", reason: "Nothing in your profile speaks against it." };
}
