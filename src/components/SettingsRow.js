export function SettingsRow({
    id,
    icon,
    label,
    danger = false,
    disabled = false
}) {

    return `
        <button
            type="button"
            class="settings-row ${danger ? "danger" : ""}"
            data-setting="${id}"
            ${disabled ? "disabled" : ""}
        >

            <span class="settings-row-icon">
                <i data-lucide="${icon}"></i>
            </span>

            <span class="settings-row-content">

                <span class="settings-row-label">
                    ${label}
                </span>

                <span
                    class="settings-row-value"
                    data-value="${id}"
                ></span>

            </span>

            ${
                disabled
                    ? `<span class="settings-soon">Soon</span>`
                    : `<i
                        data-lucide="chevron-right"
                        class="settings-chevron"
                       ></i>`
            }

        </button>
    `;
}