export function Splash() {
    return `
        <section class="splash-screen">

            <div class="splash-brand">

                <img
                    src="./assets/logo/icon.png"
                    alt=""
                    class="splash-logo"
                >

                <h1 class="splash-title">
                    SkinDiary
                </h1>

            </div>

            <footer class="splash-footer">

                <p class="splash-tagline">
                    Your skin, your journey.
                </p>

                <div class="splash-loader"
                     role="status"
                     aria-label="Loading SkinDiary">

                    <span></span>
                    <span></span>
                    <span></span>

                </div>

            </footer>

        </section>
    `;
}