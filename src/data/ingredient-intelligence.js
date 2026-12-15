export const INGREDIENT_RULES = [
    {
        name: "Niacinamide",
        pattern: /\bniacinamide\b/i,
        group: "oil_control",
        goals: ["pores", "excess_oil", "oil_control", "dark_spots", "even_tone"],
        benefit: "May improve oil control and the appearance of pores."
    },
    {
        name: "Salicylic Acid",
        pattern: /\bsalicylic acid\b/i,
        group: "bha",
        goals: ["pores", "blackheads", "comedones", "acne", "texture", "clear_skin"],
        benefit: "May help reduce clogged pores and blackheads."
    },
    {
        name: "AHA",
        pattern: /\b(glycolic acid|lactic acid|mandelic acid)\b/i,
        group: "aha",
        goals: ["texture", "dullness", "dark_spots", "smooth_texture", "even_tone"],
        benefit: "May improve uneven texture and tone."
    },
    {
        name: "PHA",
        pattern: /\b(gluconolactone|lactobionic acid)\b/i,
        group: "pha",
        goals: ["texture", "dullness", "smooth_texture"],
        benefit: "May provide gentle exfoliation."
    },
    {
        name: "Retinoids",
        pattern: /\b(retinol|retinal|retinaldehyde|adapalene|tretinoin)\b/i,
        group: "retinoid",
        goals: ["acne", "comedones", "texture", "clear_skin", "smooth_texture"],
        benefit: "May improve blemishes and skin texture."
    },
    {
        name: "Benzoyl Peroxide",
        pattern: /\bbenzoyl peroxide\b/i,
        group: "benzoyl_peroxide",
        goals: ["acne", "clear_skin"],
        benefit: "May help with acne."
    },
    {
        name: "Azelaic Acid",
        pattern: /\bazelaic acid\b/i,
        group: "azelaic",
        goals: ["acne", "redness", "dark_spots", "even_tone"],
        benefit: "May help with blemishes and uneven tone."
    },
    {
        name: "Vitamin C",
        pattern: /\b(ascorbic acid|ascorbyl glucoside|sodium ascorbyl phosphate)\b/i,
        group: "antioxidant",
        goals: ["dark_spots", "dullness", "even_tone"],
        benefit: "May support a more even-looking complexion."
    },
    {
        name: "Ceramides",
        pattern: /\bceramides?\b/i,
        group: "barrier",
        goals: ["healthy_barrier", "dehydration", "flakiness", "hydration"],
        benefit: "Supports the skin's protective barrier."
    },
    {
        name: "Panthenol",
        pattern: /\bpanthenol\b/i,
        group: "soothing",
        goals: ["redness", "healthy_barrier", "dehydration"],
        benefit: "May support hydration and skin comfort."
    },
    {
        name: "Glycerin",
        pattern: /\b(glycerin|glycerine|glycerol)\b/i,
        group: "hydration",
        goals: ["dehydration", "flakiness", "hydration"],
        benefit: "Helps attract and retain moisture."
    },
    {
        name: "Hyaluronic Acid",
        pattern: /\b(hyaluronic acid|sodium hyaluronate)\b/i,
        group: "hydration",
        goals: ["dehydration", "hydration"],
        benefit: "Supports skin hydration."
    },
    {
        name: "Squalane",
        pattern: /\bsqualane\b/i,
        group: "barrier",
        goals: ["healthy_barrier", "flakiness", "hydration"],
        benefit: "Helps soften skin and reduce moisture loss."
    },
    {
        name: "Allantoin",
        pattern: /\ballantoin\b/i,
        group: "soothing",
        goals: ["redness", "healthy_barrier"],
        benefit: "May help soothe uncomfortable skin."
    },
    {
        name: "Fragrance",
        pattern: /\b(parfum|fragrance)\b/i,
        group: "fragrance",
        goals: [],
        benefit: "May be irritating for some sensitive users."
    },
    {
        name: "Denatured Alcohol",
        pattern: /\b(alcohol denat|denatured alcohol|sd alcohol)\b/i,
        group: "drying",
        goals: [],
        benefit: "May contribute to dryness depending on the formulation."
    }
];

INGREDIENT_RULES.push(
    {
        name: "Zinc Oxide",
        pattern: /\bzinc oxide\b/i,
        group: "uv_filter",
        goals: ["dark_spots", "even_tone", "healthy_barrier"],
        benefit: "Mineral UV filter that contributes to sun protection in sunscreen."
    },
    {
        name: "Titanium Dioxide",
        pattern: /\btitanium dioxide\b/i,
        group: "uv_filter",
        goals: ["dark_spots", "even_tone"],
        benefit: "Mineral UV filter used in sunscreen formulations."
    },
    {
        name: "Organic UV Filters",
        pattern: /\b(avobenzone|octocrylene|octinoxate|octisalate|homosalate|ethylhexyl triazone|diethylamino hydroxybenzoyl hexyl benzoate|bis-ethylhexyloxyphenol methoxyphenyl triazine)\b/i,
        group: "uv_filter",
        goals: ["dark_spots", "even_tone"],
        benefit: "Contains UV filters used for sun protection."
    },
    {
        name: "Propanediol",
        pattern: /\bpropanediol\b/i,
        group: "hydration",
        goals: ["dehydration", "hydration"],
        benefit: "May help maintain skin hydration."
    },
    {
        name: "Dimethicone",
        pattern: /\bdimethicone\b/i,
        group: "barrier",
        goals: ["healthy_barrier", "hydration"],
        benefit: "May help reduce moisture loss."
    },
    {
        name: "Zinc PCA",
        pattern: /\bzinc pca\b/i,
        group: "oil_control",
        goals: ["excess_oil", "oil_control"],
        benefit: "May help with excess oil."
    },
    {
        name: "Beta Glucan",
        pattern: /\bbeta[- ]glucan\b/i,
        group: "soothing",
        goals: ["redness", "hydration", "healthy_barrier"],
        benefit: "May support hydration and skin comfort."
    },
    {
        name: "Centella Asiatica",
        pattern: /\b(centella asiatica|madecassoside|asiaticoside)\b/i,
        group: "soothing",
        goals: ["redness", "healthy_barrier"],
        benefit: "May help soothe uncomfortable skin."
    }
);
