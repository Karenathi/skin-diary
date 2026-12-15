import { RoutineAnalysisService } from "../services/routine-analysis.service.js";

const escapeHTML = value =>
    String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );

const STATUSES = {
    partial: {
        title: "Ingredient information incomplete",
        icon: "info",
        description: "Your routine structure can be assessed, but full ingredient compatibility remains unknown."
    },
    good: {
        title: "Routine looks good",
        icon: "check-circle-2",
        description: "No specific concerns identified by the current rules."
    },
    caution: {
        title: "Use with caution",
        icon: "alert-circle",
        description: "Some steps may need extra attention."
    },
    adjust: {
        title: "Routine needs adjustment",
        icon: "shield-alert",
        description: "Consider simplifying your routine."
    },
    unknown: {
        title: "Not enough information",
        icon: "circle-help",
        description: "This routine cannot be fully assessed."
    }
};

export function RoutineAnalysis(products, mode, date) {

    if (!products.length) return "";

    const analysis = RoutineAnalysisService.analyze(
        products,
        mode,
        date
    );

    const status = STATUSES[analysis.status];

    return `
        <section class="ra-card">

            <div class="ra-heading">
                <i data-lucide="sparkles"></i>
                <div>
                    <h3>Smart Routine Analysis</h3>
                    <p>Personalized for your skin profile</p>
                </div>
            </div>

            <div class="ra-status ra-${analysis.status}">
                <i data-lucide="${status.icon}"></i>
                <div>
                    <strong>${status.title}</strong>
                    <p>${status.description}</p>
                </div>
            </div>

            
            <div class="ra-primary-verdict">

                <div class="ra-verdict-icon ${analysis.structure.complete
                    ? "ra-verdict-good"
                    : "ra-verdict-improve"}">

                    <i data-lucide="${analysis.structure.complete
                        ? "check-circle-2"
                        : "circle-alert"}"></i>

                </div>

                <div>

                    <strong>
                        ${analysis.structure.complete
                            ? "Well-structured routine"
                            : "Routine could be improved"}
                    </strong>

                    <p>
                        ${analysis.structure.complete
                            ? "Your routine covers the essential skincare steps."
                            : "Consider adding the missing essential skincare steps."}
                    </p>

                    <small>
                        Based on product categories, not full ingredient compatibility.
                    </small>

                </div>

            </div>

            <div class="ra-essentials">

                <h4>
                    <i data-lucide="clipboard-check"></i>
                    Routine essentials
                </h4>

                <strong class="ra-structure-title">
                    ${analysis.structure.complete
                        ? "Essential care steps covered"
                        : "Routine could be improved"}
                </strong>

                ${[
                    ["Cleansing", analysis.structure.cleanser, "Optional in some routines"],
                    ["Moisturizing", analysis.structure.moisturizer, "Consider adding"],
                    ...(mode === "am"
                        ? [["Sun protection", analysis.structure.sunscreen, "Consider adding"]]
                        : [])
                ].map(([label, present, missing]) => `
                    <div class="ra-essential-row">
                        <i data-lucide="${present
                            ? "check-circle-2"
                            : "circle-help"}"
                            class="${present
                                ? "ra-present"
                                : "ra-absent"}"></i>
                        <span>${label}</span>
                        <small>${present ? "Included" : missing}</small>
                    </div>
                `).join("")}

                ${analysis.incompleteIngredients ? `
                    <p class="ra-muted">
                        Some ingredient information is missing,
                        incomplete or not recognized.
                        Full compatibility cannot be confirmed.
                    </p>
                ` : ""}

            </div>

            <h4>Product analysis</h4>

            ${analysis.products.map(product => {

                const original = products.find(
                    item => item.id === product.id
                );

                const image = original?.photo &&
                    /^data:image\/(jpeg|png|webp);base64,/i
                        .test(original.photo)
                    ? `<img class="ra-photo"
                        src="${escapeHTML(original.photo)}"
                        alt="">`
                    : `<div class="ra-photo ra-placeholder">
                        <i data-lucide="package"></i>
                       </div>`;

                return `
                    <div class="ra-product">

                        ${image}

                        <div class="ra-product-info">

                            <small>
                                ${escapeHTML(product.brand)}
                            </small>

                            <strong>
                                ${escapeHTML(product.name)}
                            </strong>

                            ${product.matches.length ? `
                                <div class="ra-chips">
                                    ${product.matches.map(item => `
                                        <span>
                                            ${escapeHTML(item.name)}
                                        </span>
                                    `).join("")}
                                </div>
                            ` : ""}

                            ${product.benefits.map(item => `
                                <p class="ra-benefit">
                                    <i data-lucide="check"></i>
                                    ${escapeHTML(item.benefit)}
                                </p>
                            `).join("")}

                            ${product.barrierSupport.length ? `
                                <p class="ra-benefit">
                                    <i data-lucide="shield-check"></i>
                                    Contains barrier-supporting
                                    or hydrating ingredients.
                                </p>
                            ` : ""}

                            ${!product.hasIngredients ? `
                                <p class="ra-muted">
                                    Ingredient information unavailable.
                                </p>
                            ` : ""}

                            ${product.hasIngredients &&
                              !product.matches.length ? `
                                <p class="ra-muted">
                                    No ingredients recognized
                                    by the current rules.
                                </p>
                            ` : ""}

                            ${product.rinseOff ? `
                                <small>Rinse-off product</small>
                            ` : ""}

                        </div>
                    </div>
                `;

            }).join("")}

            ${analysis.warnings.length ? `
                <div class="ra-warnings">

                    <h4>
                        <i data-lucide="alert-triangle"></i>
                        Things to watch
                    </h4>

                    ${analysis.warnings.map(warning => `
                        <p>${escapeHTML(warning)}</p>
                    `).join("")}

                </div>
            ` : ""}

            <div class="ra-coach">

                <h4>
                    <i data-lucide="shield-check"></i>
                    Coach recommendation
                </h4>

                ${analysis.recommendations.map(item => `
                    <p>${escapeHTML(item)}</p>
                `).join("")}

            </div>

            <p class="ra-disclaimer">
                Based on available ingredient information and
                limited skincare rules. Concentrations, complete
                formulas and individual tolerance may be unknown.
                This is not a medical assessment or a guarantee
                of product safety.
            </p>

        </section>
    `;
}
