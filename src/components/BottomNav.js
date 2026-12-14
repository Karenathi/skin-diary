import { ROUTES } from "../utils/constants.js";

const NAV_ITEMS = [
    {
        label: "Home",
        icon: "house",
        route: ROUTES.HOME
    },
    {
        label: "Products",
        icon: "package",
        route: ROUTES.PRODUCTS
    },
    {
        label: "Scan",
        icon: "scan-face",
        route: ROUTES.SKIN_SCAN,
        featured: true
    },
    {
        label: "Journal",
        icon: "book-open",
        route: ROUTES.JOURNAL
    },
    {
        label: "Coach",
        icon: "sparkles",
        route: ROUTES.COACH
    }
];

export function BottomNav(activeRoute) {

    return `
        <nav class="bottom-nav"
             aria-label="Main navigation">

            <div class="bottom-nav-inner">

                ${NAV_ITEMS.map(item => {

                    const active = item.route === activeRoute;

                    return `
                        <a
                            href="${item.route}"
                            class="nav-item
                                ${active ? "active" : ""}
                                ${item.featured ? "featured" : ""}"
                            ${active ? 'aria-current="page"' : ""}
                        >

                            <span class="nav-icon">
                                <i data-lucide="${item.icon}"></i>
                            </span>

                            <span class="nav-label">
                                ${item.label}
                            </span>

                        </a>
                    `;

                }).join("")}

            </div>

        </nav>
    `;
}