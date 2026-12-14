export function ProgressBar(currentStep, totalSteps) {
    return `
        <div class="progress-bar"
             role="progressbar"
             aria-label="Onboarding progress"
             aria-valuemin="0"
             aria-valuemax="${totalSteps}"
             aria-valuenow="${currentStep}">

            ${Array.from(
                { length: totalSteps },
                (_, index) => `
                    <span class="progress-segment
                        ${index < currentStep ? "active" : ""}">
                    </span>
                `
            ).join("")}

        </div>
    `;
}