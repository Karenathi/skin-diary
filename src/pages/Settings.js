import { SettingsRow } from "../components/SettingsRow.js";
import { ProfileService } from "../services/profile.service.js";
import { ImageService } from "../services/image.service.js";

import { Router } from "../router.js";
import { ROUTES } from "../utils/constants.js";

import {
    SKIN_TYPES,
    SKIN_CONCERNS,
    SENSITIVITY_LEVELS,
    SKIN_GOALS
} from "../data/onboarding.data.js";


const PROFILE_FIELDS = {

    skinType: {
        title: "Skin type",
        options: SKIN_TYPES,
        multiple: false
    },

    concerns: {
        title: "Skin concerns",
        options: SKIN_CONCERNS,
        multiple: true
    },

    sensitivity: {
        title: "Skin sensitivity",
        options: SENSITIVITY_LEVELS,
        multiple: false
    },

    goals: {
        title: "Skin goals",
        options: SKIN_GOALS,
        multiple: true
    }

};


export function Settings() {

    return {

        html: `
            <div class="settings-screen">

                <main class="settings-container">

                    <header class="settings-header">

                        <a
                            href="${ROUTES.HOME}"
                            class="settings-back"
                            aria-label="Back to home"
                        >
                            <i data-lucide="arrow-left"></i>
                        </a>

                        <h1>Settings</h1>

                    </header>


                    <!-- User profile -->

                    <button
                        type="button"
                        class="settings-profile"
                        data-setting="firstName"
                    >

                        <span class="profile-avatar-wrapper">

                            <span
                                class="profile-avatar"
                                id="profile-avatar"
                            ></span>

                            <span class="profile-camera-badge">
                                <i data-lucide="camera"></i>
                            </span>

                        </span>

                        <span class="profile-information">

                            <span
                                class="profile-name"
                                id="profile-name"
                            ></span>

                            <span class="profile-subtitle">
                                Your personal skin journey
                            </span>

                            <span class="profile-edit">
                                Edit profile
                            </span>

                        </span>

                        <i data-lucide="chevron-right"></i>

                    </button>


                    <!-- Skin profile -->

                    <section class="settings-section">

                        <h2>My skin profile</h2>

                        <div class="settings-group">

                            ${SettingsRow({
                                id: "skinType",
                                icon: "droplets",
                                label: "Skin type"
                            })}

                            ${SettingsRow({
                                id: "concerns",
                                icon: "scan-face",
                                label: "Skin concerns"
                            })}

                            ${SettingsRow({
                                id: "sensitivity",
                                icon: "shield-check",
                                label: "Skin sensitivity"
                            })}

                            ${SettingsRow({
                                id: "goals",
                                icon: "target",
                                label: "Skin goals"
                            })}

                        </div>

                    </section>


                    <!-- Preferences -->

                    <section class="settings-section">

                        <h2>Preferences</h2>

                        <div class="settings-group">

                            ${SettingsRow({
                                id: "reminders",
                                icon: "bell",
                                label: "Reminders",
                                disabled: true
                            })}

                            ${SettingsRow({
                                id: "appearance",
                                icon: "sun-moon",
                                label: "Appearance",
                                disabled: true
                            })}

                            ${SettingsRow({
                                id: "language",
                                icon: "languages",
                                label: "Language",
                                disabled: true
                            })}

                        </div>

                    </section>


                    <!-- Data and privacy -->

                    <section class="settings-section">

                        <h2>Data & Privacy</h2>

                        <div class="settings-group">

                            ${SettingsRow({
                                id: "export",
                                icon: "download",
                                label: "Export my data"
                            })}

                            ${SettingsRow({
                                id: "privacy",
                                icon: "lock",
                                label: "Privacy & storage"
                            })}

                            ${SettingsRow({
                                id: "reset",
                                icon: "rotate-ccw",
                                label: "Reset skin profile",
                                danger: true
                            })}

                        </div>

                    </section>


                    <!-- About -->

                    <section class="settings-section">

                        <h2>About</h2>

                        <div class="settings-group">

                            ${SettingsRow({
                                id: "about",
                                icon: "info",
                                label: "About SkinDiary"
                            })}

                            ${SettingsRow({
                                id: "philosophy",
                                icon: "heart",
                                label: "Our philosophy"
                            })}

                        </div>

                    </section>


                    <!-- Footer -->

                    <footer class="settings-footer">

                        <div class="settings-brand">
                            SkinDiary
                            <i data-lucide="heart"></i>
                        </div>

                        <p>Version 1.0.0</p>

                        <p>Made for your skin journey.</p>

                    </footer>

                </main>


                <!-- Modal -->

                <dialog
                    class="settings-dialog"
                    id="settings-dialog"
                    aria-labelledby="dialog-title"
                >

                    <div class="dialog-header">

                        <h2 id="dialog-title"></h2>

                        <button
                            type="button"
                            class="dialog-close"
                            id="dialog-close"
                            aria-label="Close dialog"
                        >
                            <i data-lucide="x"></i>
                        </button>

                    </div>

                    <div id="dialog-content"></div>

                    <p
                        class="dialog-error"
                        id="dialog-error"
                        role="alert"
                    ></p>

                    <div
                        class="dialog-actions"
                        id="dialog-actions"
                    ></div>

                </dialog>


                <!-- Toast -->

                <div
                    class="settings-toast"
                    id="settings-toast"
                    role="status"
                    hidden
                ></div>

            </div>
        `,


        mount(root) {

            let profile = ProfileService.getProfile();

            let toastTimer;

            if (!profile) {

                Router.navigate(ROUTES.ONBOARDING);

                return;

            }

            const dialog = root.querySelector(
                "#settings-dialog"
            );

            const dialogTitle = root.querySelector(
                "#dialog-title"
            );

            const dialogContent = root.querySelector(
                "#dialog-content"
            );

            const dialogActions = root.querySelector(
                "#dialog-actions"
            );

            const dialogError = root.querySelector(
                "#dialog-error"
            );

            const toast = root.querySelector(
                "#settings-toast"
            );


            // Render avatar

            function renderAvatar(element, name, photo) {

                element.replaceChildren();

                if (photo) {

                    const image = document.createElement("img");

                    image.src = photo;

                    image.alt = "Profile photo";

                    image.className = "profile-avatar-image";

                    image.addEventListener("error", () => {

                        element.textContent =
                            (name || "B").charAt(0).toUpperCase();

                    }, { once: true });

                    element.appendChild(image);

                } else {

                    element.textContent =
                        (name || "B").charAt(0).toUpperCase();

                }

            }


            // Display profile information

            function renderProfile() {

                const name = profile.firstName || "Beautiful";

                root.querySelector(
                    "#profile-name"
                ).textContent = name;

                renderAvatar(
                    root.querySelector("#profile-avatar"),
                    name,
                    profile.profilePhoto
                );

                Object.entries(PROFILE_FIELDS).forEach(
                    ([key, config]) => {

                        const values = config.multiple
                            ? profile[key] || []
                            : [profile[key]];

                        const labels = config.options
                            .filter(option =>
                                values.includes(option.id)
                            )
                            .map(option => option.label);

                        root.querySelector(
                            `[data-value="${key}"]`
                        ).textContent = labels.length
                            ? labels.join(", ")
                            : "Not set";

                    }
                );

                root.querySelector(
                    '[data-value="language"]'
                ).textContent = "English";

                root.querySelector(
                    '[data-value="appearance"]'
                ).textContent = "Light";

            }


            // Toast notification

            function showToast(message) {

                clearTimeout(toastTimer);

                toast.textContent = message;

                toast.hidden = false;

                toastTimer = setTimeout(() => {

                    toast.hidden = true;

                }, 3000);

            }


            // Open modal

            function openDialog(title, content) {

                dialogTitle.textContent = title;

                dialogContent.innerHTML = content;

                dialogActions.innerHTML = "";

                dialogError.textContent = "";

                window.lucide?.createIcons();

                dialog.showModal();

            }


            // Create modal button

            function addDialogButton(
                label,
                callback,
                style = "primary"
            ) {

                const button = document.createElement(
                    "button"
                );

                button.type = "button";

                button.className =
                    `dialog-button ${style}`;

                button.textContent = label;

                button.addEventListener(
                    "click",
                    callback
                );

                dialogActions.appendChild(button);

                return button;

            }


            // Save profile changes

            function saveChanges(changes) {

                const saved = ProfileService.updateProfile(
                    changes
                );

                if (!saved) {

                    dialogError.textContent =
                        "Unable to save your changes.";

                    return;

                }

                profile = ProfileService.getProfile();

                renderProfile();

                dialog.close();

                showToast("Profile updated successfully.");

            }


            // Edit profile and profile photo

            function editName() {

                let pendingPhoto =
                    profile.profilePhoto || null;

                let processing = false;

                openDialog(
                    "Edit profile",
                    `
                        <div class="edit-profile-photo">

                            <div
                                class="edit-profile-avatar"
                                id="edit-profile-avatar"
                            ></div>

                            <h3>Profile photo</h3>

                            <p>Make your profile yours.</p>

                        </div>


                        <div class="photo-actions">

                            <button
                                type="button"
                                class="photo-action"
                                id="take-photo"
                            >
                                <i data-lucide="camera"></i>
                                Take a photo
                            </button>

                            <button
                                type="button"
                                class="photo-action"
                                id="choose-photo"
                            >
                                <i data-lucide="image"></i>
                                Choose from gallery
                            </button>

                            <button
                                type="button"
                                class="photo-action remove-photo"
                                id="remove-photo"
                            >
                                <i data-lucide="trash-2"></i>
                                Remove photo
                            </button>

                        </div>


                        <input
                            type="file"
                            id="camera-input"
                            accept="image/*"
                            capture="user"
                            hidden
                        >

                        <input
                            type="file"
                            id="gallery-input"
                            accept="image/*"
                            hidden
                        >


                        <label
                            class="settings-input-label"
                            for="edit-first-name"
                        >
                            First name
                        </label>

                        <input
                            id="edit-first-name"
                            class="settings-input"
                            type="text"
                            maxlength="40"
                            autocomplete="given-name"
                            placeholder="Your first name"
                        >
                    `
                );


                const nameInput = dialogContent.querySelector(
                    "#edit-first-name"
                );

                const avatar = dialogContent.querySelector(
                    "#edit-profile-avatar"
                );

                const cameraInput = dialogContent.querySelector(
                    "#camera-input"
                );

                const galleryInput = dialogContent.querySelector(
                    "#gallery-input"
                );

                const takePhotoButton = dialogContent.querySelector(
                    "#take-photo"
                );

                const choosePhotoButton = dialogContent.querySelector(
                    "#choose-photo"
                );

                const removePhotoButton = dialogContent.querySelector(
                    "#remove-photo"
                );

                nameInput.value = profile.firstName || "";


                function updatePreview() {

                    renderAvatar(
                        avatar,
                        nameInput.value,
                        pendingPhoto
                    );

                    removePhotoButton.hidden = !pendingPhoto;

                }


                addDialogButton(
                    "Cancel",
                    () => dialog.close(),
                    "secondary"
                );


                const saveButton = addDialogButton(
                    "Save changes",
                    () => {

                        if (processing) {
                            return;
                        }

                        const firstName =
                            nameInput.value.trim();

                        if (!firstName) {

                            dialogError.textContent =
                                "Please enter your first name.";

                            return;

                        }

                        saveChanges({
                            firstName,
                            profilePhoto: pendingPhoto
                        });

                    }
                );


                async function handlePhoto(input) {

                    const file = input.files?.[0];

                    if (!file || processing) {
                        return;
                    }

                    processing = true;

                    saveButton.disabled = true;

                    takePhotoButton.disabled = true;

                    choosePhotoButton.disabled = true;

                    removePhotoButton.disabled = true;

                    saveButton.textContent = "Processing...";

                    dialogError.textContent = "";

                    try {

                        const photo =
                            await ImageService.compressImage(
                                file,
                                256,
                                0.85
                            );

                        if (!dialog.open || !avatar.isConnected) {
                            return;
                        }

                        pendingPhoto = photo;

                        updatePreview();

                    } catch (error) {

                        if (dialog.open && avatar.isConnected) {

                            dialogError.textContent =
                                error.message ||
                                "Unable to process this photo.";

                        }

                    } finally {

                        processing = false;

                        saveButton.disabled = false;

                        takePhotoButton.disabled = false;

                        choosePhotoButton.disabled = false;

                        removePhotoButton.disabled = false;

                        saveButton.textContent = "Save changes";

                        input.value = "";

                    }

                }


                takePhotoButton.addEventListener(
                    "click",
                    () => cameraInput.click()
                );

                choosePhotoButton.addEventListener(
                    "click",
                    () => galleryInput.click()
                );

                cameraInput.addEventListener(
                    "change",
                    () => handlePhoto(cameraInput)
                );

                galleryInput.addEventListener(
                    "change",
                    () => handlePhoto(galleryInput)
                );

                removePhotoButton.addEventListener(
                    "click",
                    () => {

                        pendingPhoto = null;

                        updatePreview();

                    }
                );

                nameInput.addEventListener(
                    "input",
                    updatePreview
                );

                updatePreview();

            }


            // Edit skin profile

            function editField(key) {

                const config = PROFILE_FIELDS[key];

                let selected = config.multiple
                    ? [...(profile[key] || [])]
                    : [profile[key]].filter(Boolean);

                openDialog(
                    config.title,
                    `
                        <p class="dialog-description">

                            ${
                                config.multiple
                                    ? "Select all that apply."
                                    : "Select one option."
                            }

                        </p>

                        <div class="settings-options"></div>
                    `
                );

                const optionsContainer =
                    dialogContent.querySelector(
                        ".settings-options"
                    );


                function updateOptions() {

                    optionsContainer.querySelectorAll(
                        ".settings-option"
                    ).forEach(button => {

                        const active = selected.includes(
                            button.dataset.option
                        );

                        button.classList.toggle(
                            "selected",
                            active
                        );

                        button.setAttribute(
                            "aria-pressed",
                            String(active)
                        );

                    });

                }


                config.options.forEach(option => {

                    const button = document.createElement(
                        "button"
                    );

                    button.type = "button";

                    button.className = "settings-option";

                    button.dataset.option = option.id;

                    const label = document.createElement(
                        "span"
                    );

                    label.textContent = option.label;

                    const check = document.createElement(
                        "span"
                    );

                    check.className = "option-check";

                    check.innerHTML =
                        '<i data-lucide="check"></i>';

                    button.append(label, check);

                    button.addEventListener("click", () => {

                        if (!config.multiple) {

                            selected = [option.id];

                        } else if (selected.includes(option.id)) {

                            selected = selected.filter(
                                id => id !== option.id
                            );

                        } else if (option.id === "none") {

                            selected = ["none"];

                        } else {

                            selected = selected.filter(
                                id => id !== "none"
                            );

                            selected.push(option.id);

                        }

                        dialogError.textContent = "";

                        updateOptions();

                    });

                    optionsContainer.appendChild(button);

                });

                updateOptions();

                window.lucide?.createIcons();

                addDialogButton(
                    "Cancel",
                    () => dialog.close(),
                    "secondary"
                );

                addDialogButton("Save changes", () => {

                    if (!selected.length) {

                        dialogError.textContent =
                            "Please select at least one option.";

                        return;

                    }

                    saveChanges({

                        [key]: config.multiple
                            ? selected
                            : selected[0]

                    });

                });

            }


            // Reset profile

            function resetProfile() {

                openDialog(
                    "Reset your skin profile?",
                    `
                        <p class="dialog-description">
                            Your current skin profile and profile
                            photo will be removed from this device.
                        </p>

                        <p class="dialog-description">
                            You will need to complete the
                            onboarding again. This action
                            cannot be undone.
                        </p>
                    `
                );

                addDialogButton(
                    "Cancel",
                    () => dialog.close(),
                    "secondary"
                );

                addDialogButton(
                    "Reset profile",
                    () => {

                        if (!ProfileService.resetProfile()) {

                            dialogError.textContent =
                                "Unable to reset your profile.";

                            return;

                        }

                        dialog.close();

                        Router.navigate(ROUTES.ONBOARDING);

                    },
                    "danger"
                );

            }


            // Information dialogs

            const information = {

                privacy: {

                    title: "Privacy & storage",

                    content: `
                        <p class="dialog-description">
                            Your skin profile and profile photo
                            are stored locally in your browser
                            using LocalStorage.
                        </p>

                        <p class="dialog-description">
                            SkinDiary does not currently require
                            an account or send your skin profile
                            to a backend server.
                        </p>

                        <p class="dialog-description">
                            Clearing your browser's site data
                            may remove your saved information.
                        </p>
                    `

                },

                about: {

                    title: "About SkinDiary",

                    content: `
                        <p class="dialog-description">
                            SkinDiary is your personal skincare
                            companion, designed to help you
                            understand your skin, organize your
                            products and build consistent habits.
                        </p>

                        <p class="dialog-description">
                            Version 1.0.0
                        </p>
                    `

                },

                philosophy: {

                    title: "Our philosophy",

                    content: `
                        <p class="dialog-description">
                            Healthy skin is not perfect skin.
                        </p>

                        <p class="dialog-description">
                            We believe in gentle routines,
                            consistency and respecting your
                            skin barrier.
                        </p>

                        <p class="dialog-description">
                            SkinDiary supports your skincare
                            journey but does not provide
                            medical diagnoses.
                        </p>
                    `

                }

            };


            // Settings actions

            root.querySelectorAll(
                "[data-setting]"
            ).forEach(button => {

                button.addEventListener("click", () => {

                    const action = button.dataset.setting;

                    if (action === "firstName") {

                        editName();

                    } else if (PROFILE_FIELDS[action]) {

                        editField(action);

                    } else if (action === "reset") {

                        resetProfile();

                    } else if (action === "export") {

                        const exported =
                            ProfileService.exportProfile();

                        showToast(
                            exported
                                ? "Profile export requested."
                                : "Unable to export your profile."
                        );

                    } else if (information[action]) {

                        openDialog(
                            information[action].title,
                            information[action].content
                        );

                        addDialogButton(
                            "Close",
                            () => dialog.close()
                        );

                    }

                });

            });


            root.querySelector(
                "#dialog-close"
            ).addEventListener("click", () => {

                dialog.close();

            });


            renderProfile();


            // Cleanup

            return () => {

                clearTimeout(toastTimer);

                if (dialog.open) {

                    dialog.close();

                }

            };

        }

    };

}