export function SkinConcernCard(concern) {

    return `
        <article class="skin-concern-card">

            <img
                src="${concern.image}"
                alt="Illustration of ${concern.label}"
                class="concern-image"
                loading="lazy"
            >

            <div class="concern-card-content">

                <span class="concern-icon">
                    <i data-lucide="${concern.icon}"></i>
                </span>

                <h3 class="concern-label">
                    ${concern.label}
                </h3>

            </div>

        </article>
    `;
}