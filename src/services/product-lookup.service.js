const BASE_URL = "https://world.openbeautyfacts.org";

const FIELDS = [
    "code",
    "product_name",
    "product_name_en",
    "brands",
    "categories",
    "ingredients_text",
    "ingredients_text_en",
    "quantity"
].join(",");


function normalizeProduct(product) {

    return {

        barcode: product.code || "",

        name:
            product.product_name_en ||
            product.product_name ||
            "",

        brand: product.brands || "",

        categories: product.categories || "",

        ingredients:
            product.ingredients_text_en ||
            product.ingredients_text ||
            "",

        quantity: product.quantity || "",

        source: "Open Beauty Facts",

        sourceUrl: product.code
            ? `${BASE_URL}/product/${encodeURIComponent(product.code)}`
            : BASE_URL

    };

}


export const ProductLookupService = {

    async search(query) {

        const searchTerm = query.trim();

        if (searchTerm.length < 3) {

            throw new Error(
                "Please enter at least 3 characters."
            );

        }

        const url = new URL(
            `${BASE_URL}/cgi/search.pl`
        );

        url.search = new URLSearchParams({

            search_terms: searchTerm,

            search_simple: "1",

            action: "process",

            json: "1",

            page_size: "10",

            fields: FIELDS

        }).toString();


        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            15000
        );


        try {

            const response = await fetch(url, {

                signal: controller.signal,

                credentials: "omit"

            });


            if (response.status === 429) {

                throw new Error(
                    "Too many searches. Please try again later."
                );

            }


            if (!response.ok) {

                throw new Error(
                    "Product database is currently unavailable."
                );

            }


            const data = await response.json();

            return (data.products || [])

                .map(normalizeProduct)

                .filter(product => product.name);

        } catch (error) {

            if (error.name === "AbortError") {

                throw new Error(
                    "Search timed out. Please try again."
                );

            }

            if (error instanceof TypeError) {

                throw new Error(
                    "Unable to connect to the product database."
                );

            }

            throw error;

        } finally {

            clearTimeout(timeout);

        }

    }

};