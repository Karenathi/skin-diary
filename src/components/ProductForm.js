import {
    ImageService
} from "../services/image.service.js";

import {
    ProductIdentificationService
} from "../services/product-identification.service.js";


export function ProductForm({

    product = null,

    onSave,

    onCancel

}) {

    let pendingPhoto = product?.photo || null;

    let processingPhoto = false;

    let saving = false;


    const form = document.createElement("form");

    form.className = "product-form smart-product-form";


    form.innerHTML = `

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
                name="camera"
                accept="image/*"
                capture="environment"
                hidden
            >

            <input
                type="file"
                name="gallery"
                accept="image/*"
                hidden
            >

        </div>


        <label class="product-field">

            <span>Product name</span>

            <input
                type="text"
                name="name"
                placeholder="e.g. CeraVe Foaming Cleanser"
                minlength="3"
                maxlength="150"
                required
            >

            <small>
                Include the brand and full product name.
            </small>

        </label>


        <div class="smart-product-info">

            <div class="smart-product-info-icon">

                <i data-lucide="sparkles"></i>

            </div>

            <div>

                <h3>Leave the research to us!</h3>

                <p>
                    We'll automatically look up your
                    product and its ingredients online.
                </p>

            </div>

        </div>


        <div
            class="smart-product-loading"
            role="status"
            hidden
        >

            <div class="smart-product-spinner"></div>

            <div>

                <h3 class="smart-loading-title">
                    Searching online...
                </h3>

                <p class="smart-loading-description">
                    Finding your product information.
                </p>

            </div>

        </div>


        <p
            class="product-form-error"
            role="alert"
        ></p>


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


    const preview = form.querySelector(
        ".product-photo-preview"
    );

    const nameInput = form.elements.name;

    const cameraInput = form.elements.camera;

    const galleryInput = form.elements.gallery;

    const errorElement = form.querySelector(
        ".product-form-error"
    );

    const loadingElement = form.querySelector(
        ".smart-product-loading"
    );

    const loadingTitle = form.querySelector(
        ".smart-loading-title"
    );

    const loadingDescription = form.querySelector(
        ".smart-loading-description"
    );

    const saveButton = form.querySelector(
        '[type="submit"]'
    );

    const cancelButton = form.querySelector(
        '[data-action="cancel"]'
    );

    const removePhotoButton = form.querySelector(
        '[data-action="remove-photo"]'
    );

    const photoButtons = form.querySelectorAll(
        ".product-photo-button"
    );


    nameInput.value = product

        ? `${product.brand || ""} ${product.name}`.trim()

        : "";


    const originalName = nameInput.value;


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

                <span>Add a product photo</span>

            `;

        }

        removePhotoButton.hidden = !pendingPhoto;

        window.lucide?.createIcons();

    }


    function updateLoadingState() {

        const busy = processingPhoto || saving;

        saveButton.disabled = busy;

        cancelButton.disabled = busy;

        nameInput.disabled = busy;

        removePhotoButton.disabled = busy;

        photoButtons.forEach(button => {

            button.disabled = busy;

        });

        loadingElement.hidden = !saving;


        saveButton.textContent = processingPhoto

            ? "Processing photo..."

            : saving

                ? "Please wait..."

                : product

                    ? "Save changes"

                    : "Add product";

    }


    async function handlePhoto(input) {

        const file = input.files?.[0];

        if (!file || saving || processingPhoto) {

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
                "Unable to process this photo.";

        } finally {

            processingPhoto = false;

            input.value = "";

            updateLoadingState();

        }

    }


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


    form.addEventListener("submit", async event => {

        event.preventDefault();


        if (saving || processingPhoto) {

            return;

        }


        const name = nameInput.value.trim();

        errorElement.textContent = "";


        if (name.length < 3) {

            errorElement.textContent =
                "Please enter the full product name.";

            return;

        }


        if (!pendingPhoto) {

            errorElement.textContent =
                "Please add a photo of your product.";

            return;

        }


        saving = true;

        updateLoadingState();


        try {

            let data;


            if (product && name === originalName) {

                data = {

                    photo: pendingPhoto

                };

            } else {

                loadingTitle.textContent =
                    "Searching online...";

                loadingDescription.textContent =
                    "Finding your product and its ingredients.";


                const identifiedProduct =

                await ProductIdentificationService.identify(
                    name,
                    pendingPhoto
                )


                if (!form.isConnected) {

                    return;

                }


                data = {

                    ...identifiedProduct,

                    photo: pendingPhoto

                };


                // Preserve previously retrieved ingredients
                // if an updated search is unsuccessful.

                if (

                    product &&

                    identifiedProduct.identificationStatus !==
                        "ingredients_found"

                ) {

                    errorElement.textContent =
                        "Unable to verify the new product name. "
                        + "Your existing product has been preserved.";

                    return;

                }

            }


            loadingTitle.textContent =
                "Saving your product...";

            loadingDescription.textContent =
                "Adding it to your skincare collection.";


            await onSave(data);


        } catch (error) {

            errorElement.textContent =

                error.message ||

                "Unable to save your product.";


        } finally {

            saving = false;

            updateLoadingState();

        }

    });


    renderPhoto();

    return form;

}

