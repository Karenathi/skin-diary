import { INGREDIENT_RULES } from "../data/ingredient-intelligence.js";
import { StorageService } from "./storage.service.js";
import { JournalService, dayKey } from "./journal.service.js";

const ACTIVE_GROUPS = [
    "aha",
    "bha",
    "pha",
    "retinoid",
    "benzoyl_peroxide"
];

const EXFOLIANT_GROUPS = ["aha", "bha", "pha"];

export const RoutineAnalysisService = {

    analyzeProduct(product, profile = {}) {

        const ingredients = String(product.ingredients || "").trim();

        const concerns = [
            ...(profile.concerns || []),
            ...(profile.goals || [])
        ];

        const matches = ingredients
            ? INGREDIENT_RULES.filter(rule =>
                rule.pattern.test(ingredients)
            )
            : [];

        const groups = [...new Set(
            matches.map(rule => rule.group)
        )];

        const benefits = matches.filter(rule =>
            rule.goals.some(goal => concerns.includes(goal))
        );

        const barrierSupport = matches.filter(rule =>
            ["barrier", "hydration", "soothing"].includes(rule.group)
        );

        const rinseOff = [
            "cleanser",
            "oil_cleanser"
        ].includes(product.category);

        const warnings = [];

        if (!ingredients) {
            warnings.push("Ingredient information is missing.");
        }

        if (
            profile.sensitivity === "high" &&
            groups.includes("fragrance")
        ) {
            warnings.push(
                "Contains fragrance, which may irritate sensitive skin."
            );
        }

        if (
            (profile.skinType === "dry" ||
             profile.concerns?.includes("dehydration")) &&
            groups.includes("drying")
        ) {
            warnings.push(
                "Contains alcohol that may contribute to dryness."
            );
        }

        if (
            profile.sensitivity === "high" &&
            groups.some(group => ACTIVE_GROUPS.includes(group))
        ) {
            warnings.push(
                "Introduce potentially irritating actives cautiously."
            );
        }

        return {
            id: product.id,
            name: product.name,
            brand: product.brand,
            category: product.category,
            matches,
            groups,
            benefits,
            barrierSupport,
            warnings,
            rinseOff,
            hasIngredients: Boolean(ingredients)
        };
    },

    analyze(products, mode = "pm", date = dayKey()) {

        const profile =
            StorageService.get("user_profile") || {};

        const results = products.map(product =>
            this.analyzeProduct(product, profile)
        );

        const warnings = [];
        const recommendations = [];

        let needsAdjustment = false;

        const leaveOn = results.filter(
            product => !product.rinseOff
        );

        const exfoliants = leaveOn.filter(product =>
            product.groups.some(group =>
                EXFOLIANT_GROUPS.includes(group)
            )
        );

        const retinoids = leaveOn.filter(product =>
            product.groups.includes("retinoid")
        );

        const peroxide = leaveOn.filter(product =>
            product.groups.includes("benzoyl_peroxide")
        );

        const activeProducts = results.filter(product =>
            product.groups.some(group =>
                ACTIVE_GROUPS.includes(group)
            )
        );

        const missingIngredients = results.filter(
            product => !product.hasIngredients
        );

        const hasMoisturizer = products.some(
            product => product.category === "moisturizer"
        );

        const hasSunscreen = products.some(
            product => product.category === "sunscreen"
        );

        if (exfoliants.length > 1) {

            needsAdjustment = true;

            warnings.push(
                "Multiple leave-on exfoliating products may increase irritation."
            );

            recommendations.push(
                "Consider using only one exfoliating treatment in this routine."
            );
        }

        if (retinoids.length && exfoliants.length) {

            needsAdjustment = true;

            warnings.push(
                "Combining retinoids and exfoliating acids may increase irritation."
            );

            recommendations.push(
                "Consider alternating these treatments on different evenings."
            );
        }

        if (retinoids.length && peroxide.length) {

            warnings.push(
                "Retinoids and benzoyl peroxide may increase irritation. Compatibility depends on the specific formulation."
            );

            recommendations.push(
                "Follow product instructions or your prescribed treatment plan."
            );
        }

        if (retinoids.length > 1) {

            needsAdjustment = true;

            warnings.push(
                "More than one retinoid product is selected."
            );
        }

        if (mode === "am" && retinoids.length) {

            warnings.push(
                "Many retinoids are intended for evening use. Check the product instructions."
            );
        }

        if (mode === "am" && !hasSunscreen) {

            warnings.push(
                "No sunscreen is included in this morning routine."
            );

            recommendations.push(
                "Consider broad-spectrum SPF 30 or higher as your final skincare step."
            );
        }

        if (!hasMoisturizer && activeProducts.length) {

            warnings.push(
                "Active treatments are selected without a moisturizer."
            );

            recommendations.push(
                "Consider adding a suitable moisturizer to support skin comfort."
            );
        }

        const sunscreenIndex = products.findIndex(
            product => product.category === "sunscreen"
        );

        if (
            mode === "am" &&
            sunscreenIndex !== -1 &&
            sunscreenIndex !== products.length - 1
        ) {
            warnings.push(
                "Sunscreen should generally be the final skincare step."
            );
        }

        if (
            profile.sensitivity === "high" &&
            activeProducts.length > 1
        ) {

            warnings.push(
                "Your sensitive skin profile suggests caution with multiple active products."
            );
        }

        // Recent reactions recorded in the Journal.
        const recentTags = [];
        const referenceDate = new Date(date + "T12:00:00");

        for (let i = 0; i < 3; i++) {

            const previous = new Date(referenceDate);

            previous.setDate(previous.getDate() - i);

            const entry = JournalService.get(
                dayKey(previous)
            );

            recentTags.push(...(entry.tags || []));
        }

        const recentIrritation = recentTags.some(tag =>
            /redness|irritation|dryness/i.test(tag)
        );

        if (recentIrritation && activeProducts.length) {

            needsAdjustment = true;

            warnings.push(
                "You recently reported redness, dryness or irritation."
            );

            recommendations.push(
                "Consider pausing optional irritating actives and choosing a gentle recovery routine."
            );
        }

        // Include product-specific precautions.
        results.forEach(product => {

            product.warnings.forEach(warning => {

                warnings.push(
                    `${product.name}: ${warning}`
                );
            });
        });

        if (missingIngredients.length) {

            recommendations.push(
                "Complete the ingredient information before relying on this assessment."
            );
        }

        if (
            profile.concerns?.includes("pores") ||
            profile.concerns?.includes("blackheads")
        ) {

            recommendations.push(
                "Focus on reducing pore congestion and improving pore appearance without over-exfoliating."
            );
        }

        const hasCleanser = products.some(product =>
            ["cleanser", "oil_cleanser"].includes(product.category)
        );

        const structure = {
            cleanser: hasCleanser,
            moisturizer: hasMoisturizer,
            sunscreen: hasSunscreen,
            complete: hasMoisturizer &&
                (mode !== "am" || hasSunscreen)
        };

        const incompleteIngredients = results.some(product =>
            !product.hasIngredients ||
            !product.matches.length
        ) || products.some(product =>
            /\\.\\.\\.|…/.test(String(product.ingredients || ""))
        );

        if (structure.complete) {
            recommendations.unshift(
                mode === "am"
                    ? "Your morning routine includes moisturizing and sun protection."
                    : "Your evening routine includes a moisturizing step."
            );
        } else {
            recommendations.unshift(
                "Consider completing the essential skincare steps."
            );
        }

        let status = "good";

        if (needsAdjustment) {
            status = "adjust";
        } else if (incompleteIngredients) {
            status = "partial";
        } else if (warnings.length) {
            status = "caution";
        }

        if (!products.length) {
            status = "unknown";
        }

        if (!recommendations.length) {

            recommendations.push(
                "Keep your routine consistent and monitor how your skin responds."
            );
        }

        return {
            status,
            products: results,
            structure,
            incompleteIngredients,
            warnings: [...new Set(warnings)],
            recommendations: [...new Set(recommendations)]
        };
    }
};
