import { StorageService } from "../services/storage.service.js";
import { STORAGE_KEYS } from "../utils/constants.js";

export function Home() {

    const profile = StorageService.get(
        STORAGE_KEYS.USER_PROFILE
    );

    return {
        html: `
            <section style="padding: 32px; text-align: center;">

                <img
                    src="./assets/logo/icon.png"
                    alt=""
                    style="width: 100px; margin: 0 auto 24px;"
                >

                <h1 id="home-greeting"
                    style="color: var(--color-primary);">
                </h1>

                <p style="margin-top: 16px;">
                    Your skincare journey starts here. ♡
                </p>

            </section>
        `,

        mount(root) {
            root.querySelector("#home-greeting").textContent =
                `Hello, ${profile?.firstName || "beautiful"}!`;
        }
    };
}