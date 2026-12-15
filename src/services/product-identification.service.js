
import { ProductLookupService } from "./product-lookup.service.js";
import { IngredientService } from "./ingredient.service.js";
import { OCRService } from "./ocr.service.js";
import { WebSearchService } from "./web-search.service.js";
import { IngredientExtractionService } from "./ingredient-extraction.service.js";


function normalize(value) {

    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/:/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

}


function getTokens(value) {

    return [...new Set(
        normalize(value)
            .split(" ")
            .filter(Boolean)
    )];

}


function calculateMatch(query, product) {

    const queryTokens = getTokens(query);

    const productTokens = getTokens(
        `${product.brand || ""} ${product.name || ""}`
    );

    if (!queryTokens.length || !productTokens.length) {
        return 0;
    }

    const matched = queryTokens.filter(
        token => productTokens.includes(token)
    ).length;

    const coverage = matched / queryTokens.length;
    const precision = matched / productTokens.length;

    return (coverage * 0.7) + (precision * 0.3);

}


function detectCategory(product) {

    const text = normalize(
        `${product.name || ""} ${product.categories || ""}`
    );

    const rules = [

        ["sunscreen", /\b(spf|sunscreen|sun cream|suncare)\b/],

        ["eye_care", /\b(eye cream|eye serum)\b/],

        ["lip_care", /\b(lip balm|lip care)\b/],

        ["oil_cleanser", /\b(cleansing oil|cleansing balm)\b/],

        ["cleanser", /\b(cleanser|cleansing gel|face wash|cleansing foam)\b/],

        ["exfoliant", /\b(exfoliant|peeling|exfoliating toner)\b/],

        ["toner", /\btoner\b/],

        ["essence", /\bessence\b/],

        ["serum", /\b(serum|ampoule)\b/],

        ["moisturizer", /\b(moisturizer|moisturiser|moisturizing|moisturising|cream|lotion)\b/],

        ["mask", /\bmask\b/],

        ["treatment", /\b(treatment|spot treatment)\b/]

    ];

    return rules.find(
        ([id, pattern]) => pattern.test(text)
    )?.[0] || "other";

}


function createUnverifiedResult(name, status) {

    return {

        name,

        brand: "",

        category: detectCategory({ name }),

        barcode: null,

        ingredients: "",

        keyIngredients: [],

        ingredientGroups: [],

        ingredientSource: null,

        ingredientSourceUrl: null,

        identificationStatus: status,

        identifiedAt: null

    };

}


function createVerifiedResult(product, fallbackName) {

    const ingredients = String(
        product.ingredients || ""
    ).trim();

    const analysis = IngredientService.analyze(
        ingredients
    );

    return {

        name: product.name || fallbackName,

        brand: product.brand || "",

        category: detectCategory(product),

        barcode: product.barcode || null,

        ingredients,

        keyIngredients: analysis.keyIngredients,

        ingredientGroups: analysis.groups,

        ingredientSource: product.source || null,

        ingredientSourceUrl: product.sourceUrl || null,

        identificationStatus: ingredients
            ? "ingredients_found"
            : "ingredients_missing",

        identifiedAt: new Date().toISOString()

    };

}


function getIdentityTokens(value) {

    const genericWords = new Set([

        "cleanser", "cleansing", "foam",
        "gel", "cream", "serum", "toner",
        "face", "wash", "skin", "skincare",
        "ingredients", "ingredient", "inci",
        "explained", "product", "ml", "g",
        "the", "for", "and", "with",
        "full", "list", "review"

    ]);

    return getTokens(value).filter(token =>

        token.length >= 2 &&
        !genericWords.has(token) &&
        !/^\d+$/.test(token)

    );

}


export const ProductIdentificationService = {


    async buildSearchQuery(name, photo) {

        if (!photo) {
            return name;
        }

        try {

            const result = await OCRService.recognize(
                photo
            );
            
            console.log("OCR result:", result);

            if (!result.success || result.confidence < 65) {
                return name;
            }

            const text = OCRService.cleanText(
                result.text
            );

            const nameTokens = getTokens(name);
            const photoTokens = getTokens(text);

            const sharedTokens = nameTokens.filter(
                token => photoTokens.includes(token)
            );

            if (!sharedTokens.length) {
                return name;
            }

            const extraTokens = photoTokens.filter(
                token => !nameTokens.includes(token)
            );

            return `${name} ${extraTokens.slice(0, 8).join(" ")}`
                .trim()
                .slice(0, 150);

        } catch (error) {

            console.warn("OCR unavailable:", error);

            return name;

        }

    },


    async searchOpenBeautyFacts(query) {

        const results = await ProductLookupService.search(
            query
        );

        if (!results.length) {
            return null;
        }

        const ranked = results

            .map(product => ({

                product,

                score: calculateMatch(query, product)

            }))

            .sort((a, b) => b.score - a.score);

        const best = ranked[0];
        const second = ranked[1];

        if (best.score < 0.85) {
            return null;
        }

        const ambiguous = second &&

            best.score - second.score < 0.08 &&

            normalize(best.product.ingredients) !==
            normalize(second.product.ingredients);

        if (ambiguous) {
            return null;
        }

        if (!String(best.product.ingredients || "").trim()) {
            return null;
        }

        return best.product;

    },


    async searchWeb(query) {

        const results = await WebSearchService.search(
            query
        );

        const identityTokens = getIdentityTokens(query);

        // A brand alone is not enough to identify a product.
        if (identityTokens.length < 2) {
            return null;
        }

        const relevantPages = results.filter(page => {

            const titleTokens = getTokens(page.title);

            return identityTokens.every(
                token => titleTokens.includes(token)
            );

        });

        const candidates =
            IngredientExtractionService.extractFromResults(
                relevantPages
            );

        if (!candidates.length) {
            return null;
        }

        const first = candidates[0];

        const conflicting = candidates.some(candidate =>

            normalize(candidate.ingredients) !==
            normalize(first.ingredients)

        );

        if (conflicting) {
            return null;
        }

        // Web extraction requires additional verification.
        // Do not save an unconfirmed formula as verified.

        return first;

    },


    async identify(productName, photo = null) {

        const name = String(productName || "").trim();

        if (name.length < 3) {

            throw new Error(
                "Please enter the full product name."
            );

        }

        const query = await this.buildSearchQuery(
            name,
            photo
        );

        let lookupFailed = false;

        try {

            const product =
                await this.searchOpenBeautyFacts(query);

            if (product) {

                return createVerifiedResult(
                    product,
                    name
                );

            }

        } catch (error) {

            lookupFailed = true;

            console.warn(
                "Open Beauty Facts unavailable:",
                error
            );

        }

        try {

            const candidate = await this.searchWeb(
                query
            );

            if (candidate) {

                console.info(
                    "Potential ingredient list:",
                    candidate
                );

                return {

                    ...createUnverifiedResult(
                        name,
                        "uncertain"
                    ),

                    ingredientSource: "Firecrawl",

                    ingredientSourceUrl: candidate.sourceUrl

                };

            }

            return createUnverifiedResult(
                name,
                "not_found"
            );

        } catch (error) {

            console.warn(
                "Web identification failed:",
                error
            );

            return createUnverifiedResult(
                name,
                lookupFailed
                    ? "lookup_failed"
                    : "not_found"
            );

        }

    }

};
