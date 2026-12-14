import { ROUTES } from "../utils/constants.js";

export function RoutineCard(type, completed = false) {

    const isMorning = type === "am";

    const title = isMorning
        ? "Morning routine"
        : "Evening routine";

    const icon = isMorning
        ? "sun"
        : "moon";

    return `
        <a
            href="${ROUTES.JOURNAL}"
            class="routine-card ${isMorning ? "morning" : "evening"}"
        >

            <span class="routine-icon">
                <i data-lucide="${icon}"></i>
            </span>

            <div class="routine-info">

                <h3>${title}</h3>

                <p>
                    ${completed ? "Completed" : "Not logged yet"}
                </p>

            </div>

            <span class="routine-status ${completed ? "completed" : ""}">

                <i data-lucide="${completed ? "check-circle-2" : "circle"}"></i>

            </span>

        </a>
    `;
}