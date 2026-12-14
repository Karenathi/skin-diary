import { Splash } from "./pages/Splash.js";

const app = document.querySelector("#app");

function init() {
    app.innerHTML = Splash();
}

init();