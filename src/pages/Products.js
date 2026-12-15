import { Header } from "../components/Header.js";

import { BottomNav } from "../components/BottomNav.js";

import { ProductCard } from "../components/ProductCard.js";

import { ProductForm } from "../components/ProductForm.js";

import { ProductService } from "../services/product.service.js";

import { ROUTES } from "../utils/constants.js";

import {
    PRODUCT_CATEGORIES,
    PRODUCT_ROUTINES,
    PRODUCT_STATUSES,
    PRODUCT_FREQUENCIES
} from "../data/products.data.js";


export function Products() {

    return {

        html: `

            <div class="products-screen">

                <main class="products-container">

                    ${Header()}


                    <!-- Heading -->

                    <section class="products-heading">

                        <div>

                            <h1>My products</h1>

                            <p>Your little skincare collection.</p>

                        </div>

                        <button
                            type="button"
                            class="products-add-button"
                            id="add-product"
                            aria-label="Add product"
                        >
                            <i data-lucide="plus"></i>
                        </button>

                    </section>


                    <!-- Statistics -->

                    <section class="products-stats">

                        <div class="product-stat total">

                            <i data-lucide="package"></i>

                            <strong id="stat-total">0</strong>

                            <span>Products</span>

                        </div>

                        <div class="product-stat in-use">

                            <i data-lucide="heart"></i>

                            <strong id="stat-in-use">0</strong>

                            <span>In use</span>

                        </div>

                        <div class="product-stat actives">

                            <i data-lucide="flask-conical"></i>

                            <strong id="stat-actives">0</strong>

                            <span>Treatments</span>

                        </div>

                    </section>


                    <!-- Search -->

                    <div class="products-search">

                        <i data-lucide="search"></i>

                        <input
                            type="search"
                            id="product-search"
                            placeholder="Search your products..."
                            aria-label="Search products"
                        >

                    </div>


                    <!-- Category filters -->

                    <div
                        class="products-filters"
                        id="products-filters"
                    >

                        <button
                            type="button"
                            class="product-filter active"
                            data-category="all"
                            aria-pressed="true"
                        >
                            All
                        </button>

                        ${PRODUCT_CATEGORIES.map(category => `

                            <button
                                type="button"
                                class="product-filter"
                                data-category="${category.id}"
                                aria-pressed="false"
                            >
                                ${category.label}
                            </button>

                        `).join("")}

                    </div>


                    <!-- Collection -->

                    <section class="products-collection">

                        <div class="products-collection-heading">

                            <h2>Your collection</h2>

                            <span id="products-count"></span>

                        </div>

                        <div
                            class="products-grid"
                            id="products-grid"
                        ></div>

                        <div
                            class="products-empty"
                            id="products-empty"
                            hidden
                        ></div>

                        <p
                            class="products-page-error"
                            id="products-error"
                            role="alert"
                        ></p>

                    </section>

                </main>


                ${BottomNav(ROUTES.PRODUCTS)}


                <!-- Product modal -->

                <dialog
                    class="products-dialog"
                    id="products-dialog"
                    aria-labelledby="products-dialog-title"
                >

                    <div class="products-dialog-header">

                        <h2 id="products-dialog-title"></h2>

                        <button
                            type="button"
                            class="products-dialog-close"
                            id="products-dialog-close"
                            aria-label="Close dialog"
                        >
                            <i data-lucide="x"></i>
                        </button>

                    </div>

                    <div id="products-dialog-content"></div>

                </dialog>


                <!-- Toast -->

                <div
                    class="products-toast"
                    id="products-toast"
                    role="status"
                    hidden
                ></div>

            </div>

        `,


        mount(root) {

            let products = [];

            let activeCategory = "all";

            let searchQuery = "";

            let toastTimer;

            let disposed = false;

            let loading = true;


            const grid = root.querySelector(
                "#products-grid"
            );

            const empty = root.querySelector(
                "#products-empty"
            );

            const errorElement = root.querySelector(
                "#products-error"
            );

            const dialog = root.querySelector(
                "#products-dialog"
            );

            const dialogTitle = root.querySelector(
                "#products-dialog-title"
            );

            const dialogContent = root.querySelector(
                "#products-dialog-content"
            );

            const toast = root.querySelector(
                "#products-toast"
            );


            // Toast

            function showToast(message) {

                if (disposed) return;

                clearTimeout(toastTimer);

                toast.textContent = message;

                toast.hidden = false;

                toastTimer = setTimeout(() => {

                    toast.hidden = true;

                }, 3000);

            }


            // Modal

            function openDialog(title) {

                dialogTitle.textContent = title;

                dialogContent.replaceChildren();

                if (!dialog.open) {

                    dialog.showModal();

                }

                dialog.scrollTop = 0;

            }


            function closeDialog() {

                dialog.close();

            }


            // Statistics

            function renderStats() {

                root.querySelector(
                    "#stat-total"
                ).textContent = products.length;


                root.querySelector(
                    "#stat-in-use"
                ).textContent = products.filter(

                    product => product.status === "in_use"

                ).length;


                root.querySelector(
                    "#stat-actives"
                ).textContent = products.filter(

                    product => [

                        "treatment",

                        "exfoliant"

                    ].includes(product.category)

                ).length;

            }


            // Filter products

            function getFilteredProducts() {

                return products.filter(product => {

                    const matchesCategory =

                        activeCategory === "all" ||

                        product.category === activeCategory;


                    const category = PRODUCT_CATEGORIES.find(

                        item => item.id === product.category

                    );


                    const searchableText = [

                        product.name,

                        product.brand,

                        category?.label || "",

                        ...(product.keyIngredients || [])

                    ].join(" ").toLowerCase();


                    const matchesSearch = searchableText.includes(

                        searchQuery.toLowerCase().trim()

                    );


                    return matchesCategory && matchesSearch;

                });

            }


            // Empty state

            function renderEmptyState() {

                empty.hidden = false;


                if (!products.length) {

                    empty.innerHTML = `

                        <div class="products-empty-icon">

                            <i data-lucide="package-open"></i>

                        </div>

                        <h3>Your collection starts here</h3>

                        <p>
                            Add your favorite skincare products
                            and get to know your routine better.
                        </p>

                        <button
                            type="button"
                            class="products-button primary"
                            id="add-first-product"
                        >
                            <i data-lucide="plus"></i>
                            Add your first product
                        </button>

                    `;


                    empty.querySelector(
                        "#add-first-product"
                    ).addEventListener("click", () => {

                        openProductForm();

                    });

                } else {

                    empty.innerHTML = `

                        <div class="products-empty-icon">

                            <i data-lucide="search-x"></i>

                        </div>

                        <h3>No products found</h3>

                        <p>
                            Try another search or category.
                        </p>

                        <button
                            type="button"
                            class="products-button secondary"
                            id="clear-product-filters"
                        >
                            Clear filters
                        </button>

                    `;


                    empty.querySelector(
                        "#clear-product-filters"
                    ).addEventListener("click", () => {

                        activeCategory = "all";

                        searchQuery = "";

                        root.querySelector(
                            "#product-search"
                        ).value = "";

                        updateFilters();

                        renderProducts();

                    });

                }

                window.lucide?.createIcons();

            }


            // Render collection

            function renderProducts() {

                if (disposed || loading) return;

                const filtered = getFilteredProducts();

                grid.replaceChildren();

                empty.hidden = true;


                root.querySelector(
                    "#products-count"
                ).textContent =

                    `${filtered.length} ${
                        filtered.length === 1
                            ? "product"
                            : "products"
                    }`;


                if (!filtered.length) {

                    renderEmptyState();

                    return;

                }


                filtered.forEach(product => {

                    grid.appendChild(

                        ProductCard(
                            product,
                            openProductDetails
                        )

                    );

                });


                window.lucide?.createIcons();

            }


            // Load IndexedDB products

            async function loadProducts() {

                loading = true;

                errorElement.textContent = "";

                empty.hidden = true;

                grid.textContent = "Loading your collection...";


                try {

                    const result =
                        await ProductService.getAll();

                    if (disposed) return;

                    products = result;

                    loading = false;

                    renderStats();

                    renderProducts();

                } catch (error) {

                    if (disposed) return;

                    loading = false;

                    grid.replaceChildren();

                    errorElement.textContent =
                        "Unable to load your collection. Please try again.";

                    console.error(error);

                }

            }


            // Update category filters

            function updateFilters() {

                root.querySelectorAll(
                    ".product-filter"
                ).forEach(button => {

                    const selected =

                        button.dataset.category === activeCategory;

                    button.classList.toggle(
                        "active",
                        selected
                    );

                    button.setAttribute(
                        "aria-pressed",
                        String(selected)
                    );

                });

            }


            // Add / edit product

            function openProductForm(product = null) {

                openDialog(

                    product ? "Edit product" : "Add product"

                );


                const form = ProductForm({

                    product,

                    onCancel: closeDialog,

                    async onSave(data) {

                        if (product) {

                            await ProductService.update(

                                product.id,

                                data

                            );

                        } else {

                            await ProductService.create(data);

                        }


                        if (disposed) return;

                        closeDialog();

                        showToast(

                            product

                                ? "Product updated."

                                : "Product added to your collection!"

                        );

                        await loadProducts();

                    }

                });


                dialogContent.appendChild(form);

                window.lucide?.createIcons();

            }


            // Product details

            function openProductDetails(product) {

                openDialog("Product details");


                const category = PRODUCT_CATEGORIES.find(

                    item => item.id === product.category

                ) || PRODUCT_CATEGORIES.at(-1);


                const routine = PRODUCT_ROUTINES.find(

                    item => item.id === product.routine

                );


                const status = PRODUCT_STATUSES.find(

                    item => item.id === product.status

                );


                const frequency = PRODUCT_FREQUENCIES.find(

                    item => item.id === product.frequency

                );


                const details = document.createElement("div");

                details.className = "product-details";


                details.innerHTML = `

                    <div class="product-details-photo">

                        <i data-lucide="${category.icon}"></i>

                    </div>

                    <p class="product-details-brand"></p>

                    <h3 class="product-details-name"></h3>

                    <span class="product-details-category"></span>

                    <div class="product-details-information"></div>

                    <div class="product-details-actions">

                        <button
                            type="button"
                            class="products-button primary"
                            data-action="edit"
                        >
                            <i data-lucide="pencil"></i>
                            Edit product
                        </button>

                        <button
                            type="button"
                            class="products-button danger"
                            data-action="delete"
                        >
                            <i data-lucide="trash-2"></i>
                            Delete
                        </button>

                    </div>

                `;


                const photoContainer = details.querySelector(
                    ".product-details-photo"
                );

                photoContainer.style.backgroundColor =
                    category.color;


                if (product.photo) {

                    const image = document.createElement("img");

                    image.src = product.photo;

                    image.alt = product.name;

                    image.addEventListener("error", () => {

                        image.remove();

                    });

                    photoContainer.appendChild(image);

                }


                details.querySelector(
                    ".product-details-brand"
                ).textContent = product.brand;


                details.querySelector(
                    ".product-details-name"
                ).textContent = product.name;


                details.querySelector(
                    ".product-details-category"
                ).textContent = category.label;


                const infoContainer = details.querySelector(".product-details-information");
                infoContainer.classList.add("product-details-modern");
                function section(title, icon) {
                    const node = document.createElement("section");
                    node.className = "product-detail-section";
                    const heading = document.createElement("h4");
                    heading.className = "product-detail-section-title";
                    heading.innerHTML = `<i data-lucide="${icon}"></i>`;
                    heading.append(document.createTextNode(title));
                    node.append(heading);
                    infoContainer.append(node);
                    return node;
                }
                const usage = section("Routine & usage", "sun-moon");
                const usageGrid = document.createElement("div");
                usageGrid.className = "product-usage-grid";
                for (const [label, value, icon, type] of [["Routine", routine?.label, "sun-moon", "routine"], ["Frequency", frequency?.label, "calendar-days", "frequency"]]) {
                    const card = document.createElement("div");
                    card.className = `product-usage-card ${type}`;
                    card.innerHTML = `<i data-lucide="${icon}"></i><span></span><strong></strong>`;
                    card.querySelector("span").textContent = label;
                    card.querySelector("strong").textContent = value || "Not specified";
                    usageGrid.append(card);
                }
                usage.append(usageGrid);
                const keys = section("Key ingredients", "flask-conical");
                const chips = document.createElement("div");
                chips.className = "product-key-ingredients";
                for (const ingredient of product.keyIngredients || []) {
                    const chip = document.createElement("span");
                    chip.className = "product-ingredient-chip";
                    chip.textContent = ingredient;
                    chips.append(chip);
                }
                if (!chips.children.length) chips.textContent = "Not available";
                keys.append(chips);
                const full = section(
                    product.ingredientSource === "Manually entered"
                        ? "Manually entered ingredients"
                        : "Ingredients from source",
                    "list"
                );
                const list = document.createElement("ol");
                list.className = "product-inci-list";
                const rawIngredients = String(product.ingredients || "");

                let cleanIngredients;

                if (rawIngredients.includes("\\")) {
                    cleanIngredients = Array.from(
                        rawIngredients.matchAll(
                            /\b\d+\s*(?:\\\s*){2,}([^\\]+?)\s*(?=\\)/g
                        ),
                        match => match[1].trim()
                    ).filter(name =>
                        name &&
                        !/rating|comedogenic|irritancy/i.test(name)
                    );
                } else {
                    cleanIngredients = rawIngredients
                        .split(/[,;](?![^()]*\))(?!\d)/)
                        .map(name => name.trim())
                        .filter(Boolean);
                }

                for (const ingredient of cleanIngredients) {
                    const item = document.createElement("li");
                    item.textContent = ingredient;
                    list.append(item);
                }
                if (list.children.length) full.append(list);
                else full.append(document.createTextNode("Not available"));
                const source = document.createElement("p");
                source.className = "product-ingredient-source";
                source.textContent =
                    product.ingredientSource === "Manually entered"
                        ? "Source: Manually entered. Not independently verified."
                        : "Online ingredient lists may differ from your packaging.";
                try {
                    const url = new URL(product.ingredientSourceUrl);
                    if (["https:", "http:"].includes(url.protocol)) {
                        const link = document.createElement("a");
                        link.href = url.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = product.ingredientSource || url.hostname;
                        source.append(document.createTextNode(" Source: "), link);
                    }
                } catch {}
                full.append(source);
                const personal = section("Product information", "calendar-days");
                for (const [label, value] of [["Status", status?.label], ["Opening date", product.openingDate], ["Expiration date", product.expirationDate], ["Period after opening", product.pao ? `${product.pao} months` : null], ["Personal notes", product.notes]]) {
                    const row = document.createElement("div");
                    row.className = "product-information-row";
                    const name = document.createElement("span");
                    name.textContent = label;
                    const text = document.createElement("strong");
                    text.textContent = value || "Not specified";
                    row.append(name, text);
                    personal.append(row);
                }

                details.querySelector(
                    '[data-action="edit"]'
                ).addEventListener("click", () => {

                    openProductForm(product);

                });


                details.querySelector(
                    '[data-action="delete"]'
                ).addEventListener("click", () => {

                    confirmDelete(product);

                });


                dialogContent.appendChild(details);

                window.lucide?.createIcons();

            }


            // Delete confirmation

            function confirmDelete(product) {

                openDialog("Delete product?");


                dialogContent.innerHTML = `

                    <div class="product-delete-confirmation">

                        <div class="products-empty-icon">

                            <i data-lucide="trash-2"></i>

                        </div>

                        <p class="delete-message"></p>

                        <p>
                            This action cannot be undone.
                        </p>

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
                                type="button"
                                class="products-button danger"
                                data-action="confirm"
                            >
                                Delete product
                            </button>

                        </div>

                    </div>

                `;


                dialogContent.querySelector(
                    ".delete-message"
                ).textContent =

                    `Remove ${product.name} from your collection?`;


                dialogContent.querySelector(
                    '[data-action="cancel"]'
                ).addEventListener("click", () => {

                    openProductDetails(product);

                });


                const confirmButton = dialogContent.querySelector(
                    '[data-action="confirm"]'
                );

                const deleteError = dialogContent.querySelector(
                    ".product-form-error"
                );


                confirmButton.addEventListener("click", async () => {

                    confirmButton.disabled = true;

                    try {

                        await ProductService.remove(product.id);

                        if (disposed) return;

                        closeDialog();

                        showToast("Product removed.");

                        await loadProducts();

                    } catch (error) {

                        deleteError.textContent =
                            error.message || "Unable to delete product.";

                        confirmButton.disabled = false;

                    }

                });


                window.lucide?.createIcons();

            }


            // Events

            root.querySelector(
                "#add-product"
            ).addEventListener("click", () => {

                openProductForm();

            });


            root.querySelector(
                "#product-search"
            ).addEventListener("input", event => {

                searchQuery = event.target.value;

                renderProducts();

            });


            root.querySelectorAll(
                ".product-filter"
            ).forEach(button => {

                button.addEventListener("click", () => {

                    activeCategory = button.dataset.category;

                    updateFilters();

                    renderProducts();

                });

            });


            root.querySelector(
                "#products-dialog-close"
            ).addEventListener("click", closeDialog);


            // Initial load

            loadProducts();


            // Router cleanup

            return () => {

                disposed = true;

                clearTimeout(toastTimer);

                if (dialog.open) {

                    dialog.close();

                }

            };

        }

    };

}
