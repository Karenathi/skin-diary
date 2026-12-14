import { createProduct } from "../models/Product.js";

import { ImageService } from "../services/image.service.js";

import {
    PRODUCT_CATEGORIES,
    PRODUCT_ROUTINES,
    PRODUCT_STATUSES,
    PRODUCT_FREQUENCIES,
    PRODUCT_PAO
} from "../data/products.data.js";


function createOptions(items, placeholder = "") {

    return `

        ${placeholder
            ? `<option value="">${placeholder}</option>`
            : ""
        }

        ${items.map(item => `
            <option value="${item.id}">
                ${item.label}
            </option>
        `).join("")}

    `;

}


export function ProductForm({

    product = null,

    onSave,

    onCancel

}) {

    const initialProduct = {

        ...createProduct(),

        ...(product || {})

    };


    let pendingPhoto = initialProduct.photo;

    let processingPhoto = false;

    let saving = false;


    const form = document.createElement("form");

    form.className = "product-form";


    form.innerHTML = `

        <!-- Product photo -->

        <div class="product-photo-section">

            <div class="product-photo-preview"></div>

            <div class="product-photo-actions">

                <button
                    type="button"
                    class="product-photo-button"
                    data-action="camera"
                >
                    <i data-lucide="camera"></i>
                    Take photo
                </button>

                <button
                    type="button"
                    class="product-photo-button"
                    data-action="gallery"
                >
                    <i data-lucide="image"></i>
                    Gallery
                </button>

            </div>

            <button
                type="button"
                class="product-remove-photo"
                data-action="remove-photo"
                hidden
            >
                Remove photo
            </button>

            <input
                type="file"
                accept="image/*"
                capture="environment"
                name="camera"
                hidden
            >

            <input
                type="file"
                accept="image/*"
                name="gallery"
                hidden
            >

        </div>


        <!-- Basic information -->

        <section class="product-form-section">

            <h3>Basic information</h3>

            <label class="product-field">

                <span>Product name *</span>

                <input
                    type="text"
                    name="name"
                    placeholder="e.g. Niacinamide 10%"
                    maxlength="100"
                    required
                >

            </label>

            <label class="product-field">

                <span>Brand *</span>

                <input
                    type="text"
                    name="brand"
                    placeholder="e.g. The Ordinary"
                    maxlength="80"
                    required
                >

            </label>

            <label class="product-field">

                <span>Category *</span>

                <select name="category" required>

                    ${createOptions(
                        PRODUCT_CATEGORIES,
                        "Select a category"
                    )}

                </select>

            </label>

        </section>


        <!-- Ingredients -->

        <section class="product-form-section">

            <h3>Ingredients</h3>

            <label class="product-field">

                <span>Key ingredients</span>

                <textarea
                    name="keyIngredients"
                    rows="3"
                    maxlength="500"
                    placeholder="Niacinamide, Zinc PCA..."
                ></textarea>

                <small>
                    Separate each ingredient with a comma.
                </small>

            </label>

            <label class="product-field">

                <span>Full ingredient list (INCI)</span>

                <textarea
                    name="ingredients"
                    rows="5"
                    maxlength="10000"
                    placeholder="Paste the full ingredient list here..."
                ></textarea>

            </label>

        </section>


        <!-- Routine -->

        <section class="product-form-section">

            <h3>Routine & usage</h3>

            <label class="product-field">

                <span>When do you use it?</span>

                <select name="routine">

                    ${createOptions(PRODUCT_ROUTINES)}

                </select>

            </label>

            <label class="product-field">

                <span>Frequency</span>

                <select name="frequency">

                    ${createOptions(PRODUCT_FREQUENCIES)}

                </select>

            </label>

            <label class="product-field">

                <span>Product status</span>

                <select name="status">

                    ${createOptions(PRODUCT_STATUSES)}

                </select>

            </label>

        </section>


        <!-- Shelf life -->

        <section class="product-form-section">

            <h3>Shelf life</h3>

            <label class="product-field">

                <span>Opening date</span>

                <input
                    type="date"
                    name="openingDate"
                >

            </label>

            <label class="product-field">

                <span>Expiration date</span>

                <input
                    type="date"
                    name="expirationDate"
                >

            </label>

            <label class="product-field">

                <span>Period after opening (PAO)</span>

                <select name="pao">

                    ${createOptions(
                        PRODUCT_PAO,
                        "Not specified"
                    )}

                </select>

                <small>
                    Check the open jar symbol on the packaging.
                </small>

            </label>

        </section>


        <!-- Personal notes -->

        <section class="product-form-section">

            <h3>Personal notes</h3>

            <label class="product-field">

                <span>How does your skin feel about it?</span>

                <textarea
                    name="notes"
                    rows="4"
                    maxlength="3000"
                    placeholder="Texture, reactions, results..."
                ></textarea>

            </label>

        </section>


        <p
            class="product-form-error"
            role="alert"
        ></p>


        <!-- Actions -->

        <div class="product-form-actions">

            <button
                type="button"
                class="products-button secondary"
                data-action="cancel"
            >
                Cancel
            </button>

            <button
                type="submit"
                class="products-button primary"
            >
                ${product ? "Save changes" : "Add product"}
            </button>

        </div>

    `;


    // Form elements

    const preview = form.querySelector(
        ".product-photo-preview"
    );

    const cameraInput = form.elements.camera;

    const galleryInput = form.elements.gallery;

    const errorElement = form.querySelector(
        ".product-form-error"
    );

    const saveButton = form.querySelector(
        '[type="submit"]'
    );

    const removePhotoButton = form.querySelector(
        '[data-action="remove-photo"]'
    );

    const photoButtons = form.querySelectorAll(
        ".product-photo-button"
    );

    const cancelButton = form.querySelector(
        '[data-action="cancel"]'
    );


    // Populate existing product values

    const fields = [

        "name",

        "brand",

        "category",

        "ingredients",

        "routine",

        "frequency",

        "status",

        "openingDate",

        "expirationDate",

        "pao",

        "notes"

    ];


    fields.forEach(field => {

        form.elements[field].value =
            initialProduct[field] ?? "";

    });


    form.elements.keyIngredients.value =
        (initialProduct.keyIngredients || []).join(", ");


    // Photo preview

    function renderPhoto() {

        preview.replaceChildren();

        if (pendingPhoto) {

            const image = document.createElement("img");

            image.src = pendingPhoto;

            image.alt = "Product photo preview";

            preview.appendChild(image);

        } else {

            preview.innerHTML = `
                <i data-lucide="package-plus"></i>
                <span>Add a product photo</span>
                <small>Optional</small>
            `;

        }

        removePhotoButton.hidden = !pendingPhoto;

        window.lucide?.createIcons();

    }


    // Loading state

    function updateLoadingState() {

        const busy = processingPhoto || saving;

        saveButton.disabled = busy;

        cancelButton.disabled = saving;

        removePhotoButton.disabled = busy;

        photoButtons.forEach(button => {

            button.disabled = busy;

        });

        saveButton.textContent = processingPhoto

            ? "Processing photo..."

            : saving

                ? "Saving..."

                : product

                    ? "Save changes"

                    : "Add product";

    }


    // Process selected photo

    async function handlePhoto(input) {

        const file = input.files?.[0];

        if (!file || processingPhoto || saving) {

            return;

        }

        processingPhoto = true;

        errorElement.textContent = "";

        updateLoadingState();

        try {

            pendingPhoto = await ImageService.compressImage(

                file,

                512,

                0.85

            );

            renderPhoto();

        } catch (error) {

            errorElement.textContent =
                error.message || "Unable to process photo.";

        } finally {

            processingPhoto = false;

            input.value = "";

            updateLoadingState();

        }

    }


    // Photo actions

    form.querySelector(
        '[data-action="camera"]'
    ).addEventListener("click", () => {

        cameraInput.click();

    });


    form.querySelector(
        '[data-action="gallery"]'
    ).addEventListener("click", () => {

        galleryInput.click();

    });


    cameraInput.addEventListener("change", () => {

        handlePhoto(cameraInput);

    });


    galleryInput.addEventListener("change", () => {

        handlePhoto(galleryInput);

    });


    removePhotoButton.addEventListener("click", () => {

        pendingPhoto = null;

        renderPhoto();

    });


    cancelButton.addEventListener("click", onCancel);


    // Save product

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (processingPhoto || saving) {

            return;

        }

        errorElement.textContent = "";


        const data = {

            name: form.elements.name.value.trim(),

            brand: form.elements.brand.value.trim(),

            category: form.elements.category.value,

            photo: pendingPhoto,

            keyIngredients: [

                ...new Set(

                    form.elements.keyIngredients.value

                        .split(",")

                        .map(value => value.trim())

                        .filter(Boolean)

                )

            ],

            ingredients:
                form.elements.ingredients.value.trim(),

            routine:
                form.elements.routine.value,

            frequency:
                form.elements.frequency.value,

            status:
                form.elements.status.value,

            openingDate:
                form.elements.openingDate.value || null,

            expirationDate:
                form.elements.expirationDate.value || null,

            pao:
                Number(form.elements.pao.value) || null,

            notes:
                form.elements.notes.value.trim()

        };


        if (

            data.openingDate &&

            data.expirationDate &&

            data.expirationDate < data.openingDate

        ) {

            errorElement.textContent =
                "Expiration date cannot be before opening date.";

            return;

        }


        saving = true;

        updateLoadingState();

        try {

            await onSave(data);

        } catch (error) {

            errorElement.textContent =
                error.message || "Unable to save product.";

        } finally {

            saving = false;

            updateLoadingState();

        }

    });


    renderPhoto();


    return form;

}