import {
    PRODUCT_CATEGORIES,
    PRODUCT_ROUTINES,
    PRODUCT_STATUSES
} from "../data/products.data.js";


export function ProductCard(product, onSelect) {

    const category = PRODUCT_CATEGORIES.find(
        item => item.id === product.category
    ) || PRODUCT_CATEGORIES.at(-1);

    const routine = PRODUCT_ROUTINES.find(
        item => item.id === product.routine
    );

    const status = PRODUCT_STATUSES.find(
        item => item.id === product.status
    );


    const card = document.createElement("button");

    card.type = "button";

    card.className = "product-card";


    card.innerHTML = `
        <div class="product-card-media">

            <div class="product-placeholder">
                <i data-lucide="${category.icon}"></i>
            </div>

            <span class="product-status"></span>

        </div>

        <div class="product-card-content">

            <span class="product-brand"></span>

            <h3 class="product-name"></h3>

            <span class="product-category"></span>

            <div class="product-card-routine">

                <i data-lucide="${routine?.icon || "calendar"}"></i>

                <span></span>

            </div>

        </div>
    `;


    const media = card.querySelector(
        ".product-card-media"
    );

    media.style.backgroundColor = category.color;


    if (product.photo) {

        const image = document.createElement("img");

        image.src = product.photo;

        image.alt = product.name;

        image.loading = "lazy";

        image.className = "product-card-image";

        image.addEventListener("error", () => {
            image.remove();
        });

        media.appendChild(image);

    }


    const statusElement = card.querySelector(
        ".product-status"
    );

    statusElement.textContent =
        status?.label || "Unknown";

    statusElement.dataset.status = product.status;


    card.querySelector(
        ".product-brand"
    ).textContent = product.brand;


    card.querySelector(
        ".product-name"
    ).textContent = product.name;


    card.querySelector(
        ".product-category"
    ).textContent = category.label;


    card.querySelector(
        ".product-card-routine span"
    ).textContent = routine?.label || "Not set";


    card.addEventListener("click", () => {

        onSelect(product);

    });


    return card;

}