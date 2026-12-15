const INGREDIENT_MARKERS = [
    "full ingredients list",
    "full ingredient list",
    "ingredients overview",
    "ingredient overview",
    "ingredients list",
    "ingredient list",
    "full ingredients",
    "all ingredients",
    "other ingredients",
    "ingredients",
    "inci",
    "composition",
    "liste des ingrédients"
];

const STOP_MARKERS =
    /(?:\n\s*#{1,6}\s|\n\s*\n|\bhow to use\b|\bdirections\b|\bbenefits\b|\bwarning[s]?\b|\bdisclaimer\b|\bingredients explained\b|\bingredient breakdown\b|\bproduct description\b)/i;

export const IngredientExtractionService = {

    cleanContent(content = "") {
        return String(content)
            .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
            .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/\*\*/g, "")
            .replace(/__/g, "")
            .replace(/\r/g, "")
            .trim();
    },

    isValidList(value) {
        if (!value) return false;

        if (value.length < 30 || value.length > 6000) {
            return false;
        }

        if (/https?:\/\//i.test(value)) {
            return false;
        }

        const ingredients = value
            .split(/[,;]/)
            .map(item => item.trim())
            .filter(Boolean);

        if (ingredients.length < 4) {
            return false;
        }

        const knownIngredients =
            /\b(water|aqua|glycerin|glycerine|acid|glycol|panthenol|niacinamide|extract|sodium|potassium|alcohol|betaine|ceramide|dimethicone|cocamidopropyl|butylene|propanediol|tocopherol|parfum|fragrance|oil|silica|polymer|stearate)\b/i;

        const recognized = ingredients.filter(
            item => knownIngredients.test(item)
        );

        return recognized.length >= 3;
    },

    extract(content) {
        const text = this.cleanContent(content);

        if (!text) return null;

        for (const marker of INGREDIENT_MARKERS) {

            const pattern = new RegExp(
                `(?:^|\\n)[ \\t]*#{0,6}[ \\t]*${marker}[ \\t]*[:：]?[ \\t]*(?=\\n|$|[A-Z])`,
                "gi"
            );

            const matches = [...text.matchAll(pattern)];

            for (const match of matches) {

                const start =
                    match.index + match[0].length;

                const candidate = text
                    .slice(start, start + 6000)
                    .trimStart()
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

    extractImage(content = "", sourceUrl = "") {
        const matches = String(content).matchAll(
            /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/gi
        );

        const images = [];

        for (const match of matches) {

            const alt = match[1] || "";
            const url = match[2] || "";

            if (
                /logo|icon|avatar|banner|badge|payment|social|advertisement/i
                    .test(`${alt} ${url}`)
            ) {
                continue;
            }

            try {
                const parsed = new URL(url);

                if (parsed.protocol !== "https:") {
                    continue;
                }

                images.push({
                    alt,
                    url: parsed.href
                });

            } catch {
                continue;
            }
        }

        return images;
    },

    extractFromResults(results = []) {
        return results.map(result => ({
            title: result.title,
            sourceUrl: result.url,
            ingredients: this.extract(result.content),
            images: this.extractImage(
                result.content,
                result.url
            )
        }));
    }
};