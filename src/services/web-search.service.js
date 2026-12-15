
const API_BASE_URL = `http://${window.location.hostname}:8787`;

export const WebSearchService = {

    async search(productName) {

        const name = String(productName || "").trim();

        if (name.length < 3 || name.length > 150) {

            throw new Error("Invalid product name.");

        }

        const response = await fetch(
            `${API_BASE_URL}/api/products/search`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    productName: name
                }),

                signal: AbortSignal.timeout(60000)
            }
        );

        if (!response.ok) {

            throw new Error(
                `Web search failed (${response.status}).`
            );

        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.results)) {

            throw new Error(
                data.error || "Invalid web search response."
            );

        }

        return data.results

            .map(result => ({

                title: result.title || "",

                url: result.url || "",

                description: result.description || "",

                content: result.content || ""

            }))

            .filter(result =>
                result.url && result.content.trim()
            );

    }

};
