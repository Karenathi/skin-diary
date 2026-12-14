import { ROUTES } from "../utils/constants.js";

export function Header() {

    return `
        <header class="app-header">

            <a href="${ROUTES.HOME}"
               class="app-brand">

                <span>SkinDiary</span>

                <i data-lucide="heart"></i>

            </a>

            <div class="header-actions">

                <a href="${ROUTES.SETTINGS}"
                   class="header-icon-button"
                   aria-label="Settings">

                    <i data-lucide="settings"></i>

                </a>

            </div>

        </header>
    `;
}