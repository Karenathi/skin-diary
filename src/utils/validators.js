export function validateOnboardingStep(step, profile) {
    switch (step) {
        case 1:
            return profile.firstName.trim().length > 0
                && profile.firstName.trim().length <= 50;

        case 2:
            return profile.skinType !== null;

        case 3:
            return profile.concerns.length > 0;

        case 4:
            return profile.sensitivity !== null;

        case 5:
            return profile.goals.length > 0;

        case 6:
            return true;

        default:
            return false;
    }
}