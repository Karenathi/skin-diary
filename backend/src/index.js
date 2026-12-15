import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config({
    path: new URL(
        "../.dev.vars",
        import.meta.url
    ).pathname
});

const app = express();

const PORT = 8787;

const FIRECRAWL_URL =
    "https://api.firecrawl.dev/v2/search";

const ALLOWED_ORIGINS = [
    "http://localhost:5500",
    "http://127.0.0.1:5500", "http://172.20.10.4:5500"
];

app.use(cors({
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json({
    limit: "10kb"
}));

app.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        application: "SkinDiary API",
        status: "online",
        firecrawlConfigured: Boolean(
            process.env.FIRECRAWL_API_KEY
        )
    });
});

app.post("/api/products/search", async (req, res) => {

    const productName =
        typeof req.body?.productName === "string"
            ? req.body.productName.trim()
            : "";

    if (
        productName.length < 3 ||
        productName.length > 150
    ) {
        return res.status(400).json({
            success: false,
            error: "Invalid product name."
        });
    }

    if (!process.env.FIRECRAWL_API_KEY) {
        return res.status(500).json({
            success: false,
            error: "Firecrawl API key not configured."
        });
    }

    const cleanName = productName
        .replace(/:/g, "")
        .replace(/\s+/g, " ")
        .trim();

    const searchQuery = `${cleanName} ingredients INCI`;

    try {
        console.log("");
        console.log("-----------------------------");
        console.log("Searching product:", productName);
        console.log("Search query:", searchQuery);

        const response = await fetch(
            FIRECRAWL_URL,
            {
                method: "POST",

                headers: {
                    Authorization:
                        `Bearer ${process.env.FIRECRAWL_API_KEY}`,

                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    query: searchQuery,

                    limit: 5,

                    sources: [
                        { type: "web" }
                    ],

                    scrapeOptions: {
                        formats: ["markdown"],
                        onlyMainContent: true
                    }
                }),

                signal: AbortSignal.timeout(45000)
            }
        );

        if (!response.ok) {
            console.error(
                "Firecrawl error:",
                response.status
            );

            return res.status(502).json({
                success: false,
                error: "Web search unavailable.",
                upstreamStatus: response.status
            });
        }

        const result = await response.json();

        if (result.success === false) {
            return res.status(502).json({
                success: false,
                error: "Web search failed."
            });
        }

        const pages = result.data?.web || [];

        const results = pages.map(page => ({
            title:
                page.title ||
                page.metadata?.title ||
                "",

            url:
                page.url ||
                page.metadata?.sourceURL ||
                "",

            description:
                page.description || "",

            content:
                page.markdown || ""
        }));

        console.log(
            `Found ${results.length} web results.`
        );

        results.forEach((page, index) => {
            console.log(`${index + 1}. ${page.title}`);
            console.log(`   ${page.url}`);
            console.log(
                `   Content: ${page.content.length} characters`
            );
        });

        console.log("-----------------------------");

        return res.json({
            success: true,
            productName,
            results
        });

    } catch (error) {
        console.error(
            "Product search failed:",
            error.name
        );

        return res.status(502).json({
            success: false,
            error: "Unable to complete web search."
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log("");
    console.log("SkinDiary API");
    console.log("-----------------------------");

    console.log(
        `Server: http://127.0.0.1:${PORT}`
    );

    console.log(
        "Firecrawl API:",
        process.env.FIRECRAWL_API_KEY
            ? "Configured"
            : "Missing API key"
    );

    console.log("-----------------------------");
});