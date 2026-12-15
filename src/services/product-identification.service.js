import { ProductLookupService } from "./product-lookup.service.js";
import { IngredientService } from "./ingredient.service.js";
import { WebSearchService } from "./web-search.service.js";
import { IngredientExtractionService } from "./ingredient-extraction.service.js";
import { PRODUCT_CATEGORIES } from "../data/products.data.js";

function normalize(value = "") {
    return String(value)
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

function containsTokens(value, expected) {
    const tokens = getTokens(value);
    const expectedTokens = getTokens(expected);

    return expectedTokens.length > 0 &&
        expectedTokens.every(
            token => tokens.includes(token)
        );
}

function getCategoryLabel(category) {
    return PRODUCT_CATEGORIES.find(
        item => item.id === category
    )?.label || "";
}

function matchesCategory(value, category) {
    const text = normalize(value);

    const aliases = {
        cleanser: /\b(cleanser|cleansing foam|cleansing gel|face wash)\b/,
        oil_cleanser: /\b(cleansing oil|cleansing balm|oil cleanser)\b/,
        toner: /\btoner\b/,
        essence: /\bessence\b/,
        serum: /\b(serum|ampoule)\b/,
        moisturizer: /\b(moisturizer|moisturiser|cream|lotion)\b/,
        sunscreen: /\b(sunscreen|spf|sun cream|sun stick)\b/,
        exfoliant: /\b(exfoliant|exfoliating|peeling)\b/,
        treatment: /\b(treatment|spot treatment)\b/,
        mask: /\bmask\b/,
        eye_care: /\b(eye cream|eye serum|eye mask|eye patch|eye patches)\b/,
        lip_care: /\b(lip balm|lip mask|lip care)\b/
    };

    if (category === "other") return true;

    return aliases[category]?.test(text) || false;
}

function getDomain(url) {
    try {
        return new URL(url)
            .hostname
            .replace(/^www\./, "");
    } catch {
        return "";
    }
}

function getSourceName(url) {
    const domain = getDomain(url);

    const sources = {
        "incidecoder.com": "INCI Decoder",
        "skinsort.com": "SkinSort",
        "cosdna.com": "CosDNA",
        "iherb.com": "iHerb",
        "openbeautyfacts.org": "Open Beauty Facts",
        "world.openbeautyfacts.org": "Open Beauty Facts"
    };

    return sources[domain] || domain || "Web source";
}

function normalizeIngredients(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .replace(/\s*[,;]\s*/g, ",")
        .trim()
        .replace(/\.$/, "");
}

function getProductImage(images, title, brand) {
    if (!Array.isArray(images)) return null;

    const titleTokens = getTokens(title)
        .filter(token => token.length > 2);

    const ranked = images
        .filter(image =>
            containsTokens(image.alt, brand)
        )
        .map(image => ({
            url: image.url,
            score: titleTokens.filter(token =>
                getTokens(image.alt).includes(token)
            ).length
        }))
        .sort((a, b) => b.score - a.score);

    return ranked[0]?.score >= 3
        ? ranked[0].url
        : null;
}

function createUnverifiedResult(identity, status) {
    return {
        name: identity.name,
        brand: identity.brand,
        category: identity.category,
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

    buildSearchQuery(identity) {
        const fullName =
            `${identity.brand} ${identity.name}`.trim();

        if (matchesCategory(
            fullName,
            identity.category
        )) {
            return fullName;
        }

        return `
            ${fullName}
            ${getCategoryLabel(identity.category)}
        `.replace(/\s+/g, " ").trim();
    },

    async searchOpenBeautyFacts(query, identity) {
        const results =
            await ProductLookupService.search(query);

        return results
            .filter(product => {
                const title = `
                    ${product.brand || ""}
                    ${product.name || ""}
                `;

                return containsTokens(
                    title,
                    identity.brand
                ) && matchesCategory(
                    title,
                    identity.category
                );
            })
            .map(product => ({
                title: product.name,
                brand: product.brand || identity.brand,
                category: identity.category,
                barcode: product.barcode || null,
                ingredients: String(
                    product.ingredients || ""
                ).trim(),
                source: "Open Beauty Facts",
                sourceUrl: product.sourceUrl || null,
                image: null
            }));
    },

    async searchWeb(query, identity) {
        const results =
            await WebSearchService.search(query);

        const relevantPages = results.filter(page => {

            let urlText = "";

            try {
                urlText = decodeURIComponent(
                    new URL(page.url).pathname
                );
            } catch {
                urlText = "";
            }

            const text = `${page.title} ${urlText}`;

            const brandMatches =
                containsTokens(text, identity.brand) ||
                normalize(text)
                    .replace(/\s/g, "")
                    .includes(
                        normalize(identity.brand)
                            .replace(/\s/g, "")
                    );

            return brandMatches &&
                matchesCategory(text, identity.category);
        });

        console.log(
            "Relevant product pages:",
            relevantPages.length
        );

        const extracted =
            IngredientExtractionService.extractFromResults(
                relevantPages
            );

        const candidates = extracted.map(result => ({
            title: result.title,
            brand: identity.brand,
            category: identity.category,
            barcode: null,
            ingredients: result.ingredients || "",
            source: getSourceName(result.sourceUrl),
            sourceUrl: result.sourceUrl,
            image: getProductImage(
                result.images,
                result.title,
                identity.brand
            )
        }));

        console.table(
            candidates.map(candidate => ({
                product: candidate.title,
                source: candidate.source,
                ingredientsFound: Boolean(
                    candidate.ingredients
                )
            }))
        );

        return candidates;
    },

    rankCandidates(candidates, identity) {
        const nameTokens = getTokens(identity.name);

        const ranked = candidates.map(candidate => {

            const titleTokens = getTokens(candidate.title);

            const matchingWords = nameTokens.filter(
                token => titleTokens.includes(token)
            ).length;

            const score =
                matchingWords * 10 +
                (candidate.ingredients ? 8 : 0) +
                (candidate.image ? 1 : 0);

            return {
                ...candidate,
                score
            };

        }).sort((a, b) => b.score - a.score);

        const unique = [];
        const seen = new Set();

        for (const candidate of ranked) {

            const key = [
                normalize(candidate.title),
                normalizeIngredients(candidate.ingredients)
            ].join("|");

            if (seen.has(key)) continue;

            seen.add(key);
            unique.push(candidate);
        }

        return unique.slice(0, 5);
    },

    confirmCandidate(identity, candidate) {
        const ingredients = String(
            candidate.ingredients || ""
        ).trim();

        if (!ingredients) {
            return {
                ...createUnverifiedResult(
                    identity,
                    "ingredients_missing"
                ),
                name: candidate.title || identity.name,
                ingredientSource: candidate.source,
                ingredientSourceUrl: candidate.sourceUrl
            };
        }

        const analysis =
            IngredientService.analyze(ingredients);

        return {
            name: candidate.title || identity.name,
            brand: identity.brand,
            category: identity.category,
            barcode: candidate.barcode || null,
            ingredients,
            keyIngredients: analysis.keyIngredients,
            ingredientGroups: analysis.groups,
            ingredientSource: candidate.source,
            ingredientSourceUrl: candidate.sourceUrl,
            identificationStatus: "ingredients_found",
            identifiedAt: new Date().toISOString()
        };
    },

    async identify(input) {
        const identity = {
            brand: String(input?.brand || "").trim(),
            name: String(input?.name || "").trim(),
            category: String(input?.category || "").trim()
        };

        const validCategory = PRODUCT_CATEGORIES.some(
            item => item.id === identity.category
        );

        if (
            !identity.brand ||
            !identity.name ||
            !validCategory
        ) {
            throw new Error(
                "Please complete all required fields."
            );
        }

        const query = this.buildSearchQuery(identity);

        if (query.length > 150) {
            throw new Error(
                "The product name is too long."
            );
        }

        console.log("Product search query:", query);

        let candidates = [];
        let lookupFailed = false;

        try {
            candidates =
                await this.searchOpenBeautyFacts(
                    query,
                    identity
                );

        } catch (error) {
            console.warn(
                "Open Beauty Facts unavailable:",
                error
            );
        }

        const exactMatches = candidates.filter(
            candidate =>
                candidate.ingredients &&
                containsTokens(
                    candidate.title,
                    identity.name
                )
        );

        if (!exactMatches.length) {
            try {
                const webCandidates =
                    await this.searchWeb(
                        query,
                        identity
                    );

                candidates = [
                    ...candidates,
                    ...webCandidates
                ];

            } catch (error) {
                lookupFailed = true;

                console.warn(
                    "Web search failed:",
                    error
                );
            }
        }

        if (candidates.length) {
            return {
                ...createUnverifiedResult(
                    identity,
                    "confirmation_required"
                ),
                candidates: this.rankCandidates(
                    candidates,
                    identity
                )
            };
        }

        return createUnverifiedResult(
            identity,
            lookupFailed
                ? "lookup_failed"
                : "not_found"
        );
    }
};
