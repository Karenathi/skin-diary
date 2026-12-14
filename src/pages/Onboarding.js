import { createUserProfile } from "../models/UserProfile.js";
import { ProgressBar } from "../components/ProgressBar.js";
import { StorageService } from "../services/storage.service.js";
import { validateOnboardingStep } from "../utils/validators.js";
import { STORAGE_KEYS, ROUTES } from "../utils/constants.js";
import { Router } from "../router.js";

import {
  SKIN_TYPES,
  SKIN_CONCERNS,
  SENSITIVITY_LEVELS,
  SKIN_GOALS,
} from "../data/onboarding.data.js";

const TOTAL_STEPS = 6;

export function Onboarding() {
  let currentStep = 1;
  const profile = createUserProfile();

  let container = null;

  // Escape user-generated content

  function escapeHTML(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  // Reusable option card

  function optionCard(item, selected, field) {
    return `
            <button
                type="button"
                class="option-card ${selected ? "selected" : ""}"
                data-field="${field}"
                data-value="${item.id}"
                aria-pressed="${selected}"
            >
                
${
  item.icon
    ? `
    <span class="option-icon">
        <i data-lucide="${item.icon}"></i>
    </span>
`
    : ""
}
                <span class="option-content">
                    <span class="option-label">
                        ${item.label}
                    </span>

                    ${
                      item.description
                        ? `
                        <span class="option-description">
                            ${item.description}
                        </span>
                    `
                        : ""
                    }
                </span>

               
                <span class="option-check">
    ${
      selected
        ? `
        <i data-lucide="check"></i>
    `
        : ""
    }
</span>
            </button>
        `;
  }

  // Step 1: Welcome

  function renderWelcome() {
    return `
            <div class="welcome-content">

                <img
                    src="./assets/logo/icon.png"
                    class="onboarding-logo"
                    alt=""
                >

                <h1>Let's get to know your skin.</h1>

                <p class="step-description">
                    A little about you,
                    a lot of love for your skin.
                </p>

            </div>

            <div class="input-group">

                <label for="firstName">
                    What should we call you?
                </label>

                <input
                    type="text"
                    id="firstName"
                    placeholder="Your first name"
                    value="${escapeHTML(profile.firstName)}"
                    autocomplete="given-name"
                    maxlength="50"
                >

            </div>
        `;
  }

  // Step 2: Skin type

  function renderSkinType() {
    return `
            <h1>What's your skin type?</h1>

            <p class="step-description">
                Choose the one that best describes your skin.
            </p>

            <div class="options-list">

                ${SKIN_TYPES.map((item) =>
                  optionCard(item, profile.skinType === item.id, "skinType")
                ).join("")}

            </div>
        `;
  }

  // Step 3: Skin concerns

  function renderConcerns() {
    return `
            <h1>What are your skin concerns?</h1>

            <p class="step-description">
                Select everything that applies.
            </p>

            <div class="options-grid">

                ${SKIN_CONCERNS.map((item) =>
                  optionCard(
                    item,
                    profile.concerns.includes(item.id),
                    "concerns"
                  )
                ).join("")}

            </div>
        `;
  }

  // Step 4: Sensitivity

  function renderSensitivity() {
    return `
            <h1>How sensitive is your skin?</h1>

            <p class="step-description">
                This helps us make gentler recommendations.
            </p>

            <div class="options-list">

                ${SENSITIVITY_LEVELS.map((item) =>
                  optionCard(
                    item,
                    profile.sensitivity === item.id,
                    "sensitivity"
                  )
                ).join("")}

            </div>
        `;
  }

  // Step 5: Skin goals

  function renderGoals() {
    return `
            <h1>What are your skin goals?</h1>

            <p class="step-description">
                Every skin journey is different.
            </p>

            <div class="options-list goals-list">

                ${SKIN_GOALS.map((item) =>
                  optionCard(item, profile.goals.includes(item.id), "goals")
                ).join("")}

            </div>
        `;
  }

  // Resolve stored IDs into display labels

  function getLabel(items, id) {
    return items.find((item) => item.id === id)?.label || "Not specified";
  }

  function getLabels(items, ids) {
    return ids.map((id) => getLabel(items, id)).join(", ");
  }

  // Step 6: Profile summary

  function renderSummary() {
    return `
            <div class="welcome-content">

                <img
                    src="./assets/logo/icon.png"
                    class="onboarding-logo"
                    alt=""
                >

                <h1>
                    You're all set,
                    ${escapeHTML(profile.firstName)}!
                </h1>

                <p class="step-description">
                    Your personalized skincare journey
                    starts here.
                </p>

            </div>

            <div class="profile-summary">

                <h2>Your skin profile</h2>

                <div class="summary-item">
                    <span>Skin type</span>
                    <strong>
                        ${getLabel(SKIN_TYPES, profile.skinType)}
                    </strong>
                </div>

                <div class="summary-item">
                    <span>Skin concerns</span>
                    <strong>
                        ${getLabels(SKIN_CONCERNS, profile.concerns)}
                    </strong>
                </div>

                <div class="summary-item">
                    <span>Sensitivity</span>
                    <strong>
                        ${getLabel(SENSITIVITY_LEVELS, profile.sensitivity)}
                    </strong>
                </div>

                <div class="summary-item">
                    <span>Skin goals</span>
                    <strong>
                        ${getLabels(SKIN_GOALS, profile.goals)}
                    </strong>
                </div>

            </div>

            <div class="barrier-message">
                ♡ Your skin barrier will always be our priority.
            </div>
        `;
  }

  // Step configuration

  const steps = {
    1: renderWelcome,
    2: renderSkinType,
    3: renderConcerns,
    4: renderSensitivity,
    5: renderGoals,
    6: renderSummary,
  };

  function getButtonLabel() {
    if (currentStep === 1) {
      return "Let's get started";
    }

    if (currentStep === TOTAL_STEPS) {
      return "Start my journey";
    }

    return "Continue";
  }

  // Main layout

  function render() {
    return `
            <section class="onboarding-screen">

                <header class="onboarding-header">

                    <div class="onboarding-topbar">

                        <button
                            type="button"
                            class="back-button"
                            data-action="back"
                            aria-label="Previous step"
                            ${currentStep === 1 ? "disabled" : ""}
                        >
                            ←
                        </button>

                        <span class="onboarding-brand">
                            SkinDiary ♡
                        </span>

                        <span class="step-counter">
                            ${currentStep}/${TOTAL_STEPS}
                        </span>

                    </div>

                    ${ProgressBar(currentStep, TOTAL_STEPS)}

                </header>

                <div class="onboarding-content">
                    ${steps[currentStep]()}
                </div>

                <footer class="onboarding-footer">

                    <p class="onboarding-error"
                       role="alert"></p>

                    <button
                        type="button"
                        class="continue-button"
                        data-action="next"
                        ${
                          !validateOnboardingStep(currentStep, profile)
                            ? "disabled"
                            : ""
                        }
                    >
                        ${getButtonLabel()} →
                    </button>

                </footer>

            </section>
        `;
  }

  // Update UI

  function update() {
    container.innerHTML = render();
    window.lucide?.createIcons();
}

function updateSelections() {

    const buttons = container.querySelectorAll(".option-card");

    buttons.forEach(button => {

        const { field, value } = button.dataset;

        const selected = Array.isArray(profile[field])
            ? profile[field].includes(value)
            : profile[field] === value;

        button.classList.toggle("selected", selected);

        button.setAttribute("aria-pressed", String(selected));

        const check = button.querySelector(".option-check");

        check.innerHTML = selected
            ? '<i data-lucide="check"></i>'
            : "";
    });

    const nextButton = container.querySelector(
        '[data-action="next"]'
    );

    nextButton.disabled = !validateOnboardingStep(
        currentStep,
        profile
    );

    window.lucide?.createIcons();
}

  // Multiple selection

  function toggleSelection(field, value) {
    const values = profile[field];

    if (values.includes(value)) {
      profile[field] = values.filter((item) => item !== value);
    } else {
      profile[field] = [...values, value];
    }

    // "None" is mutually exclusive

    if (field === "concerns") {
      if (value === "none") {
        profile.concerns = profile.concerns.includes("none") ? ["none"] : [];
      } else {
        profile.concerns = profile.concerns.filter((item) => item !== "none");
      }
    }
  }

  // Save completed profile

  function completeOnboarding() {
    const valid = [1, 2, 3, 4, 5].every((step) =>
      validateOnboardingStep(step, profile)
    );

    if (!valid) return;

    const now = new Date().toISOString();

    const completedProfile = {
      ...profile,
      firstName: profile.firstName.trim(),
      onboardingCompleted: true,
      createdAt: profile.createdAt || now,
      updatedAt: now,
    };

    const saved = StorageService.set(
      STORAGE_KEYS.USER_PROFILE,
      completedProfile
    );

    if (!saved) {
      container.querySelector(".onboarding-error").textContent =
        "Unable to save your profile. Please try again.";

      return;
    }

    Router.navigate(ROUTES.HOME);
  }

  // Event delegation

  function handleClick(event) {
    const button = event.target.closest("button");

    if (!button || button.disabled) return;

    const { action, field, value } = button.dataset;

    if (action === "back" && currentStep > 1) {
      currentStep--;
      update();
      return;
    }

    if (action === "next") {
      if (!validateOnboardingStep(currentStep, profile)) {
        return;
      }

      if (currentStep === TOTAL_STEPS) {
        completeOnboarding();
      } else {
        currentStep++;
        update();
      }

      return;
    }

    if (field && value) {

        if (field === "concerns" || field === "goals") {
            toggleSelection(field, value);
        } else if (
            field === "skinType" ||
            field === "sensitivity"
        ) {
            profile[field] = value;
        }
    
        updateSelections();
    }
  }

  function handleInput(event) {
    if (event.target.id !== "firstName") return;

    profile.firstName = event.target.value;

    const nextButton = container.querySelector('[data-action="next"]');

    nextButton.disabled = !validateOnboardingStep(currentStep, profile);
  }

  // Page lifecycle

  return {
    html: render(),

    mount(root) {
      container = root;

      container.addEventListener("click", handleClick);
      container.addEventListener("input", handleInput);

      return () => {
        container.removeEventListener("click", handleClick);
        container.removeEventListener("input", handleInput);
      };
    },
  };
}
