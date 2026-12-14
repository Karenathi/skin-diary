import { ROUTES } from "./utils/constants.js";

const routes = new Map();

let app = null;
let cleanup = null;

export const Router = {

    register(path, render) {
        routes.set(path, render);
    },

    navigate(path) {
        if (window.location.hash === path) {
            this.render();
        } else {
            window.location.hash = path;
        }
    },

    render() {
        const path = window.location.hash || ROUTES.HOME;
        const renderPage = routes.get(path);

        if (cleanup) {
            cleanup();
            cleanup = null;
        }

        if (!renderPage) {
            app.innerHTML = `
                <section>
                    <h1>Page not found</h1>
                    <a href="${ROUTES.HOME}">Go home</a>
                </section>
            `;
            return;
        }

        const page = renderPage();

        app.innerHTML = page.html;
        window.lucide?.createIcons();

        if (typeof page.mount === "function") {
            cleanup = page.mount(app) || null;
        }
    },

    init(container) {
        app = container;

        window.addEventListener("hashchange", () => {
            this.render();
        });

        this.render();
    }

};