import { IngredientService } from "../services/ingredient.service.js";
import { ImageService } from "../services/image.service.js";
import { ProductIdentificationService } from "../services/product-identification.service.js";
import { PRODUCT_CATEGORIES, PRODUCT_ROUTINES, PRODUCT_STATUSES, PRODUCT_FREQUENCIES, PRODUCT_PAO } from "../data/products.data.js";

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

    const options = items => items.map(item =>
        `<option value="${item.id}">${item.label}</option>`
    ).join("");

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

        ${product ? `
        <section class="personal-product-section">
            <h3><i data-lucide="calendar-days"></i> Product information</h3>
            <label class="product-field"><span>Product status</span>
                <select name="status">${options(PRODUCT_STATUSES)}</select>
            </label>
            <label class="product-field"><span>Opening date</span>
                <input type="date" name="openingDate">
                <small>When did you first open this product?</small>
            </label>
            <label class="product-field"><span>Expiration date</span>
                <input type="date" name="expirationDate">
                <small>Check the date printed on the packaging.</small>
            </label>
            <label class="product-field"><span>Period after opening (PAO)</span>
                <select name="pao"><option value="">Not specified</option>${options(PRODUCT_PAO)}</select>
                <small>Look for the open jar symbol, e.g. 12M.</small>
            </label>
            <div class="product-use-by" hidden></div>
        </section>
        <section class="personal-product-section">
            <h3><i data-lucide="sun-moon"></i> Routine &amp; usage</h3>
            <label class="product-field"><span>Routine</span><select name="routine">${options(PRODUCT_ROUTINES)}</select></label>
            <label class="product-field"><span>Frequency</span><select name="frequency">${options(PRODUCT_FREQUENCIES)}</select></label>
            <label class="product-field"><span>Personal notes</span><textarea name="notes" rows="4" maxlength="2000" placeholder="How does your skin react to this product?"></textarea></label>
        </section>
        <label class="product-refresh"><input type="checkbox" name="refreshIngredients"> Search for ingredients again</label>
        ` : ""}
        
        <section class="manual-ingredients-section">

            <h3>
                <i data-lucide="flask-conical"></i>
                Ingredient information
            </h3>

            <p class="ingredient-method-description">
                Choose how to add your ingredients.
            </p>

            <label class="ingredient-method-option">
                <input type="radio"
                       name="ingredientMethod"
                       value="auto"
                       checked>
                <span>
                    <strong>Automatic search</strong>
                    <small>Find ingredients online or keep existing information.</small>
                </span>
            </label>

            <label class="ingredient-method-option">
                <input type="radio"
                       name="ingredientMethod"
                       value="manual">
                <span>
                    <strong>Enter ingredients manually</strong>
                    <small>Add or correct your ingredient list.</small>
                </span>
            </label>

            <label class="ingredient-method-option">
                <input type="radio"
                       name="ingredientMethod"
                       value="skip">
                <span>
                    <strong>Skip for now</strong>
                    <small>Save without ingredient information.</small>
                </span>
            </label>

            <div class="manual-ingredients-editor" hidden>

                <label class="product-field">
                    <span>Full ingredient list (INCI)</span>

                    <textarea
                        name="manualIngredients"
                        rows="7"
                        maxlength="20000"
                        placeholder="Water, Glycerin, Niacinamide, Panthenol..."
                    ></textarea>
                </label>

                <p class="manual-ingredients-help">
                    Copy the complete ingredient list from
                    your packaging or the manufacturer's website.
                </p>

                <p class="manual-ingredients-count"></p>

            </div>

        </section>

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

    if (product) brandInput.required = false;
    brandInput.value = product?.brand || "";
    nameInput.value = product?.name || "";
    categoryInput.value = product?.category || "";


    const manualInput = form.elements.manualIngredients;

    const manualEditor = form.querySelector(
        ".manual-ingredients-editor"
    );

    const ingredientCount = form.querySelector(
        ".manual-ingredients-count"
    );

    const autoInfo = form.querySelector(
        ".smart-product-info"
    );

    const refreshOption = form.querySelector(
        ".product-refresh"
    );

    const submitButton = form.querySelector(
        ".smart-submit-button"
    );

    function prepareIngredientList(value) {

        const raw = String(value || "");

        if (raw.includes("\\")) {
            const names = Array.from(
                raw.matchAll(
                    /\b\d+\s*(?:\\\s*){2,}([^\\]+?)\s*(?=\\)/g
                ),
                match => match[1].trim()
            ).filter(name =>
                name &&
                !/rating|comedogenic|irritancy/i.test(name)
            );

            if (names.length) return names.join(", ");
        }

        return raw.trim();
    }

    manualInput.value = prepareIngredientList(
        product?.ingredients
    );

    if (product?.ingredientSource === "Manually entered") {
        form.elements.ingredientMethod.value = "manual";
    }

    function updateIngredientMethod() {

        const method = form.elements.ingredientMethod.value;

        manualEditor.hidden = method !== "manual";
        manualInput.required = method === "manual";

        autoInfo.hidden = method !== "auto";

        if (refreshOption) {
            refreshOption.hidden = method !== "auto";
        }

        if (method !== "auto" &&
            form.elements.refreshIngredients) {
            form.elements.refreshIngredients.checked = false;
        }

        submitButton.textContent = product
            ? "Save changes"
            : method === "auto"
                ? "Find my product"
                : "Save product";
    }

    function updateIngredientCount() {
        ingredientCount.textContent =
            manualInput.value.length + " / 20000 characters";
    }

    form.querySelectorAll('[name="ingredientMethod"]')
        .forEach(input => {
            input.addEventListener(
                "change",
                updateIngredientMethod
            );
        });

    manualInput.addEventListener(
        "input",
        updateIngredientCount
    );

    updateIngredientMethod();
    updateIngredientCount();

    function personalData() {
        if (!product) return {};
        const fields = form.elements;
        return {
            status: fields.status.value,
            openingDate: fields.openingDate.value || null,
            expirationDate: fields.expirationDate.value || null,
            pao: Number(fields.pao.value) || null,
            routine: fields.routine.value,
            frequency: fields.frequency.value,
            notes: fields.notes.value.trim()
        };
    }

    if (product) {
        for (const [key, fallback] of Object.entries({
            status: "unopened", openingDate: "", expirationDate: "",
            pao: "", routine: "both", frequency: "daily", notes: ""
        })) form.elements[key].value = product[key] ?? fallback;
        const estimate = form.querySelector(".product-use-by");
        function updateEstimate() {
            const { openingDate, expirationDate, pao } = personalData();
            let date = expirationDate ? new Date(expirationDate + "T12:00:00") : null;
            if (openingDate && pao) {
                const opened = new Date(openingDate + "T12:00:00");
                const day = opened.getDate();
                opened.setDate(1);
                opened.setMonth(opened.getMonth() + pao);
                opened.setDate(Math.min(day, new Date(opened.getFullYear(), opened.getMonth()+1, 0).getDate()));
                if (!date || opened < date) date = opened;
            }
            estimate.hidden = !date;
            estimate.textContent = date ? "Estimated use-by date: " + date.toLocaleDateString("en-GB", {day:"numeric",month:"long",year:"numeric"}) : "";
        }
        form.addEventListener("input", updateEstimate);
        updateEstimate();
    }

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
            "button, input, select, textarea"
        ).forEach(element => {
            element.disabled = busy;
        });

        loadingElement.hidden = !saving ||
            form.elements.ingredientMethod.value !== "auto" ||
            Boolean(product && !form.elements.refreshIngredients?.checked && brandInput.value.trim() === (product.brand || "") && nameInput.value.trim() === product.name && categoryInput.value === product.category);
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

        const sameIdentity = product && brand === (product.brand || "") && name === product.name && category === product.category;

        const ingredientMethod =
            form.elements.ingredientMethod.value;

        const refresh = ingredientMethod === "auto" &&
            Boolean(form.elements.refreshIngredients?.checked);

        const manualIngredients = manualInput.value
            .replace(/\r?\n/g, ", ")
            .replace(/\s+/g, " ")
            .replace(/,\s*,+/g, ", ")
            .trim()
            .replace(/^,\s*|\s*,$/g, "");

        if (ingredientMethod === "manual" && !manualIngredients) {
            showError("Please enter the ingredient list.");
            return;
        }

        if (ingredientMethod === "skip" && product?.ingredients) {
            if (!window.confirm(
                "Remove the existing ingredient information?"
            )) return;
        }

        if ((!sameIdentity || refresh) && (!brand || !name || !category)) {
            showError("Please complete all required fields.");
            return;
        }

        if (!product && !pendingPhoto) {
            showError("Please add a product photo.");
            return;
        }

        saving = true;
        updateLoadingState();

        try {
            let data;


            if (ingredientMethod === "manual") {

                const analysis = IngredientService.analyze(
                    manualIngredients
                );

                data = {
                    brand,
                    name,
                    category,
                    photo: pendingPhoto,
                    barcode: sameIdentity
                        ? product?.barcode || null
                        : null,
                    ingredients: manualIngredients,
                    keyIngredients: analysis.keyIngredients || [],
                    ingredientGroups: analysis.groups || [],
                    ingredientSource: "Manually entered",
                    ingredientSourceUrl: null,
                    identificationStatus: "ingredients_found",
                    identifiedAt: null
                };

            } else if (ingredientMethod === "skip") {

                data = {
                    brand,
                    name,
                    category,
                    photo: pendingPhoto,
                    barcode: sameIdentity
                        ? product?.barcode || null
                        : null,
                    ingredients: "",
                    keyIngredients: [],
                    ingredientGroups: [],
                    ingredientSource: null,
                    ingredientSourceUrl: null,
                    identificationStatus: "ingredients_missing",
                    identifiedAt: null
                };

            } else if (
                sameIdentity && !refresh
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
                    Boolean(product?.ingredients) &&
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

            if (!form.isConnected) return;
            await onSave({ ...data, ...personalData() });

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
