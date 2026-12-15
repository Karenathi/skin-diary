import { SkinScan } from "./pages/SkinScan.js";
import { Journal } from "./pages/Journal.js";
import { Splash } from "./pages/Splash.js";
import { Onboarding } from "./pages/Onboarding.js";
import { Home } from "./pages/Home.js";

import { Router } from "./router.js";
import { StorageService } from "./services/storage.service.js";

import {
    APP_CONFIG,
    STORAGE_KEYS,
    ROUTES
} from "./utils/constants.js";

import { Settings } from "./pages/Settings.js";
import { Products } from "./pages/Products.js";


const app = document.querySelector("#app");

function registerRoutes() {

    Router.register(ROUTES.ONBOARDING, Onboarding);
    Router.register(ROUTES.HOME, Home);
Router.register(ROUTES.SKIN_SCAN, SkinScan);
Router.register(ROUTES.JOURNAL, Journal);
    Router.register(ROUTES.SETTINGS, Settings);
    Router.register(ROUTES.PRODUCTS, Products);
}

function init() {

    // Display splash screen

    app.innerHTML = Splash();

    // Register application routes

    registerRoutes();

    // Determine initial route

    setTimeout(() => {

        const profile = StorageService.get(
            STORAGE_KEYS.USER_PROFILE
        );

        const initialRoute = profile?.onboardingCompleted
            ? ROUTES.HOME
            : ROUTES.ONBOARDING;

        history.replaceState(null, "", initialRoute);

        Router.init(app);

    }, APP_CONFIG.SPLASH_DURATION);
}

init();