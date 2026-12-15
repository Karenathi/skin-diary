import {
    ProductLookupService
} from "./product-lookup.service.js";

import {
    IngredientService
} from "./ingredient.service.js";


function normalize(value) {

    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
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
        `${product.brand} ${product.name}`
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
        `${product.name} ${product.categories}`
    );

    const rules = [

        {
            id: "sunscreen",
            pattern: /\b(spf|sunscreen|sun cream|suncare)\b/
        },

        {
            id: "eye_care",
            pattern: /\b(eye cream|eye serum)\b/
        },

        {
            id: "lip_care",
            pattern: /\b(lip balm|lip care)\b/
        },

        {
            id: "oil_cleanser",
            pattern: /\b(cleansing oil|cleansing balm)\b/
        },

        {
            id: "cleanser",
            pattern: /\b(cleanser|cleansing gel|face wash|cleansing foam)\b/
        },

        {
            id: "toner",
            pattern: /\b(toner)\b/
        },

        {
            id: "essence",
            pattern: /\b(essence)\b/
        },

        {
            id: "exfoliant",
            pattern: /\b(exfoliant|peeling|exfoliating toner)\b/
        },

        {
            id: "serum",
            pattern: /\b(serum|ampoule)\b/
        },

        {
            id: "moisturizer",
            pattern: /\b(moisturizer|moisturiser|moisturizing|moisturising|cream|lotion)\b/
        },

        {
            id: "mask",
            pattern: /\b(mask)\b/
        },

        {
            id: "treatment",
            pattern: /\b(treatment|spot treatment)\b/
        }

    ];

    return rules.find(
        rule => rule.pattern.test(text)
    )?.id || "other";

}


function createUnverifiedResult(name, status) {

    return {

        name,

        brand: "",

        category: "other",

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


export const ProductIdentificationService = {

    async identify(productName) {

        const name = productName.trim();

        if (name.length < 3) {

            throw new Error(
                "Please enter the full product name."
            );

        }


        let results;

        try {

            results = await ProductLookupService.search(name);

        } catch (error) {

            console.warn(
                "Automatic identification failed:",
                error
            );

            return createUnverifiedResult(
                name,
                "lookup_failed"
            );

        }


        if (!results.length) {

            return createUnverifiedResult(
                name,
                "not_found"
            );

        }


        const rankedResults = results

            .map(product => ({

                product,

                score: calculateMatch(name, product)

            }))

            .sort((a, b) => b.score - a.score);


        const bestMatch = rankedResults[0];

        const secondMatch = rankedResults[1];


        const sufficientlyClose =
            bestMatch.score >= 0.85;


        const ambiguous =

            secondMatch &&

            bestMatch.score - secondMatch.score < 0.08 &&

            normalize(bestMatch.product.ingredients) !==
            normalize(secondMatch.product.ingredients);


        if (!sufficientlyClose || ambiguous) {

            return createUnverifiedResult(
                name,
                "uncertain"
            );

        }


        const product = bestMatch.product;

        const ingredients = product.ingredients || "";

        const analysis = IngredientService.analyze(
            ingredients
        );


        return {

            name: product.name || name,

            brand: product.brand || "",

            category: detectCategory(product),

            barcode: product.barcode || null,

            ingredients,

            keyIngredients: analysis.keyIngredients,

            ingredientGroups: analysis.groups,

            ingredientSource: product.source,

            ingredientSourceUrl: product.sourceUrl,

            identificationStatus: ingredients.trim()

                ? "ingredients_found"

                : "ingredients_missing",

            identifiedAt: new Date().toISOString()

        };

    }

};