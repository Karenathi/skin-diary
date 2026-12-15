import { ImageService } from "../services/image.service.js";
import { ProductIdentificationService } from "../services/product-identification.service.js";
import { PRODUCT_CATEGORIES } from "../data/products.data.js";

export function ProductForm({
    product = null,
    onSave,
    onCancel
}) {
    const form = document.createElement("form");

    form.className = "product-form smart-product-form";

    let pendingPhoto = product?.photo || null;
    let processingPhoto = false;
    let saving = false;

    form.innerHTML = `
        <div class="smart-photo-section">

            <div class="smart-photo-preview" id="product-photo-preview">
                <i data-lucide="camera"></i>
            </div>

            <div class="smart-photo-actions">
                <button type="button" data-action="camera">
                    <i data-lucide="camera"></i>
                    Camera
                </button>

                <button type="button" data-action="gallery">
                    <i data-lucide="image"></i>
                    Gallery
                </button>
            </div>

            <button type="button"
                    class="remove-product-photo"
                    data-action="remove-photo"
                    hidden>
                Remove photo
            </button>

            <input type="file"
                   name="camera"
                   accept="image/*"
                   capture="environment"
                   hidden>

            <input type="file"
                   name="gallery"
                   accept="image/*"
                   hidden>
        </div>

        <div class="smart-form-field">
            <label for="product-brand">Brand *</label>

            <input id="product-brand"
                   name="brand"
                   type="text"
                   placeholder="e.g. CARE:NEL"
                   maxlength="50"
                   required>

            <small>Enter the brand written on the packaging.</small>
        </div>

        <div class="smart-form-field">
            <label for="product-name">Product name / Range *</label>

            <input id="product-name"
                   name="name"
                   type="text"
                   placeholder="e.g. Dr. Skin"
                   maxlength="75"
                   required>

            <small>Include the exact name and variant if available.</small>
        </div>

        <div class="smart-form-field">
            <label for="product-category">Product type *</label>

            <select id="product-category"
                    name="category"
                    required>

                <option value="">Select product type</option>

                ${PRODUCT_CATEGORIES.map(category => `
                    <option value="${category.id}">
                        ${category.label}
                    </option>
                `).join("")}

            </select>
        </div>

        <div class="smart-product-info">
            <i data-lucide="sparkles"></i>

            <div>
                <strong>Leave the research to us!</strong>

                <p>
                    We'll automatically look up your product
                    and discover its ingredients online.
                </p>
            </div>
        </div>

        <div class="smart-product-loading"
             role="status"
             hidden>

            <div class="smart-loading-spinner"></div>

            <strong>Finding your product...</strong>

            <p>Searching online ingredient databases.</p>
        </div>

        <p class="smart-product-error"
           role="alert"
           hidden></p>

        <div class="smart-form-actions">

            <button type="button"
                    class="smart-cancel-button"
                    data-action="cancel">
                Cancel
            </button>

            <button type="submit"
                    class="smart-submit-button">

                ${product ? "Save changes" : "Find my product"}

            </button>

        </div>
    `;

    const brandInput = form.elements.brand;
    const nameInput = form.elements.name;
    const categoryInput = form.elements.category;

    const preview = form.querySelector(
        "#product-photo-preview"
    );

    const removeButton = form.querySelector(
        '[data-action="remove-photo"]'
    );

    const errorElement = form.querySelector(
        ".smart-product-error"
    );

    const loadingElement = form.querySelector(
        ".smart-product-loading"
    );

    brandInput.value = product?.brand || "";
    nameInput.value = product?.name || "";
    categoryInput.value = product?.category || "";

    function showError(message = "") {
        errorElement.textContent = message;
        errorElement.hidden = !message;
    }

    function renderPhoto() {
        preview.replaceChildren();

        if (pendingPhoto) {
            const image = document.createElement("img");

            image.src = pendingPhoto;
            image.alt = "Product photo";

            preview.appendChild(image);
        } else {
            preview.innerHTML = `
                <i data-lucide="camera"></i>
                <span>Add product photo</span>
            `;
        }

        removeButton.hidden = !pendingPhoto;

        window.lucide?.createIcons();
    }

    function updateLoadingState() {
        const busy = processingPhoto || saving;

        form.querySelectorAll(
            "button, input, select"
        ).forEach(element => {
            element.disabled = busy;
        });

        loadingElement.hidden = !saving;
    }

    async function handlePhoto(file) {
        if (!file) return;

        processingPhoto = true;

        showError();
        updateLoadingState();

        try {
            pendingPhoto = await ImageService.compressImage(
                file,
                512,
                0.85
            );

            renderPhoto();

        } catch (error) {
            showError(
                "Unable to process this image. Please try another photo."
            );

        } finally {
            processingPhoto = false;
            updateLoadingState();
        }
    }

    form.querySelector('[data-action="camera"]')
        .addEventListener("click", () => {
            form.elements.camera.click();
        });

    form.querySelector('[data-action="gallery"]')
        .addEventListener("click", () => {
            form.elements.gallery.click();
        });

    form.elements.camera.addEventListener("change", event => {
        handlePhoto(event.target.files[0]);
        event.target.value = "";
    });

    form.elements.gallery.addEventListener("change", event => {
        handlePhoto(event.target.files[0]);
        event.target.value = "";
    });

    removeButton.addEventListener("click", () => {
        pendingPhoto = null;
        renderPhoto();
    });

    form.querySelector('[data-action="cancel"]')
        .addEventListener("click", () => {
            onCancel?.();
        });


    function confirmProduct(candidates) {
        return new Promise(resolve => {

            loadingElement.hidden = true;

            const panel = document.createElement("section");

            panel.className = "product-confirmation";

            panel.innerHTML = `
                <div class="confirmation-heading">
                    <i data-lucide="sparkles"></i>
                    <h3>Is this your product?</h3>
                </div>

                <p class="confirmation-description">
                    Select the exact product from the
                    results below.
                </p>

                <div class="confirmation-results"></div>

                <button type="button"
                        class="confirmation-retry">
                    No, search again
                </button>
            `;

            const results = panel.querySelector(
                ".confirmation-results"
            );

            function finish(candidate) {
                panel.remove();
                resolve(candidate);
            }

            candidates.forEach(candidate => {

                const card = document.createElement("article");

                card.className = "confirmation-card";

                const info = document.createElement("div");
                info.className = "confirmation-product-info";

                const photo = document.createElement("div");
                photo.className = "confirmation-photo";

                function showPlaceholder() {
                    photo.replaceChildren();
                    photo.innerHTML =
                        '<i data-lucide="package"></i>';
                    window.lucide?.createIcons();
                }

                if (candidate.image) {
                    const img = document.createElement("img");

                    img.alt = "Possible product match";
                    img.referrerPolicy = "no-referrer";

                    img.addEventListener(
                        "error",
                        showPlaceholder
                    );

                    img.src = candidate.image;

                    photo.appendChild(img);

                } else {
                    showPlaceholder();
                }

                const details = document.createElement("div");
                details.className = "confirmation-details";

                const brand = document.createElement("span");
                brand.className = "confirmation-brand";
                brand.textContent = candidate.brand;

                const name = document.createElement("h4");
                name.textContent = candidate.title;

                const status = document.createElement("span");
                status.className = candidate.ingredients
                    ? "confirmation-status found"
                    : "confirmation-status missing";

                status.textContent = candidate.ingredients
                    ? "Ingredients available"
                    : "Ingredients not available";

                details.append(brand, name, status);

                if (candidate.sourceUrl) {
                    try {
                        const url = new URL(candidate.sourceUrl);

                        if (
                            url.protocol === "https:" ||
                            url.protocol === "http:"
                        ) {
                            const source =
                                document.createElement("a");

                            source.className =
                                "confirmation-source";

                            source.href = url.href;
                            source.target = "_blank";
                            source.rel = "noopener noreferrer";

                            source.textContent =
                                "Source: " + candidate.source;

                            details.appendChild(source);
                        }
                    } catch {}
                }

                info.append(photo, details);

                const button = document.createElement("button");

                button.type = "button";
                button.className = "confirmation-accept";

                button.textContent =
                    "Yes, this is my product";

                button.addEventListener("click", () => {
                    finish(candidate);
                });

                card.append(info, button);
                results.appendChild(card);
            });

            panel.querySelector(".confirmation-retry")
                .addEventListener("click", () => {
                    finish(null);
                });

            loadingElement.after(panel);

            window.lucide?.createIcons();

            panel.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        });
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (saving || processingPhoto) return;

        showError();

        const brand = brandInput.value.trim();
        const name = nameInput.value.trim();
        const category = categoryInput.value;

        if (!brand || !name || !category) {
            showError("Please complete all required fields.");
            return;
        }

        if (!pendingPhoto) {
            showError("Please add a product photo.");
            return;
        }

        saving = true;
        updateLoadingState();

        try {
            const sameIdentity = product &&
                brand === product.brand &&
                name === product.name &&
                category === product.category;

            let data;

            if (
                sameIdentity &&
                product.identificationStatus === "ingredients_found"
            ) {
                data = {
                    photo: pendingPhoto
                };
            } else {
                let identifiedProduct =
                    await ProductIdentificationService.identify({
                        brand,
                        name,
                        category
                    });

                if (!form.isConnected) return;

                if (
                    identifiedProduct.identificationStatus ===
                    "confirmation_required"
                ) {
                    const candidate = await confirmProduct(
                        identifiedProduct.candidates
                    );

                    if (!candidate || !form.isConnected) {
                        return;
                    }

                    identifiedProduct =
                        ProductIdentificationService.confirmCandidate(
                            { brand, name, category },
                            candidate
                        );
                }

                if (
                    product?.identificationStatus === "ingredients_found" &&
                    identifiedProduct.identificationStatus !== "ingredients_found"
                ) {
                    showError(
                        "Unable to verify the new product. Your existing product has been preserved."
                    );
                    return;
                }

                data = {
                    ...identifiedProduct,
                    photo: pendingPhoto
                };
            }

            await onSave(data);

        } catch (error) {
            console.error(error);

            showError(
                error.message || "Unable to save your product."
            );

        } finally {
            saving = false;
            updateLoadingState();
        }
    });

    renderPhoto();

    return form;
}