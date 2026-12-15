
const INGREDIENT_MARKERS = [
    "full ingredients list",
    "full ingredient list",
    "ingredients list",
    "ingredient list",
    "full ingredients",
    "all ingredients",
    "ingredients",
    "inci",
    "composition",
    "liste des ingrédients"
];

const STOP_MARKERS =
    /(?:\n\s*#{1,6}\s|\n\s*\n|\bhow to use\b|\bdirections\b|\bbenefits\b|\bwarning\b|\bdescription\b|\bdisclaimer\b)/i;


export const IngredientExtractionService = {

    cleanContent(content = "") {

        return String(content)
            .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
            .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/\*\*/g, "")
            .replace(/\r/g, "")
            .trim();

    },


    isValidList(value) {

        if (!value || value.length < 40) {
            return false;
        }

        if (value.length > 6000) {
            return false;
        }

        if (/https?:\/\//i.test(value)) {
            return false;
        }

        const ingredients = value
            .split(/[,;]/)
            .map(item => item.trim())
            .filter(Boolean);

        if (ingredients.length < 5) {
            return false;
        }

        const knownIngredients =
            /\b(water|aqua|glycerin|glycerine|acid|glycol|panthenol|niacinamide|extract|sodium|potassium|alcohol|betaine|ceramide|dimethicone|cocamidopropyl)\b/i;

        const recognized = ingredients.filter(
            item => knownIngredients.test(item)
        );

        return recognized.length >= 3;

    },


    extract(content) {

        const text = this.cleanContent(content);

        if (!text) {
            return null;
        }

        for (const marker of INGREDIENT_MARKERS) {

            const pattern = new RegExp(
                `(?:^|\\n)\\s*#{0,6}\\s*${marker}\\s*[:：]?\\s*`,
                "gi"
            );

            const matches = [...text.matchAll(pattern)];

            for (const match of matches) {

                const start =
                    match.index + match[0].length;

                const candidate = text
                    .slice(start, start + 6000)
                    .split(STOP_MARKERS)[0]
                    .replace(/\s+/g, " ")
                    .trim();

                if (this.isValidList(candidate)) {
                    return candidate;
                }

            }

        }

        return null;

    },


    extractFromResults(results = []) {

        return results

            .map(result => ({

                title: result.title,

                sourceUrl: result.url,

                ingredients: this.extract(
                    result.content
                )

            }))

            .filter(result =>
                Boolean(result.ingredients)
            );

    }

};
