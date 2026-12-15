import { JournalService, dayKey } from "../services/journal.service.js";
import { Header } from "../components/Header.js";
import { BottomNav } from "../components/BottomNav.js";
import { SkinConcernCard } from "../components/SkinConcernCard.js";
import { RoutineCard } from "../components/RoutineCard.js";

import { StorageService } from "../services/storage.service.js";

import {
    ROUTES,
    STORAGE_KEYS
} from "../utils/constants.js";

import {
    getGreeting,
    formatDisplayDate
} from "../utils/date.js";

import {
    SKIN_CONCERN_DETAILS
} from "../data/skin-concerns.data.js";

export function Home() {

    const profile = StorageService.get(
        STORAGE_KEYS.USER_PROFILE
    );

    const firstName = profile?.firstName || "beautiful";

    const userConcerns = profile?.concerns || [];

    const now = new Date();

    // Prioritize the user's skin concerns

    const sortedConcerns = [...SKIN_CONCERN_DETAILS].sort(
        (a, b) =>
            Number(userConcerns.includes(b.id)) -
            Number(userConcerns.includes(a.id))
    );

    return {

        html: `
            <div class="home-screen">

                <div class="home-container">

                    ${Header()}

                    <!-- Greeting -->

                    <section class="home-greeting">

                        <p class="home-date">
                            ${formatDisplayDate(now)}
                        </p>

                        <h1 id="home-greeting-title"></h1>

                        <p class="greeting-subtitle">
                            A little self-care goes a long way.
                            <i data-lucide="heart"></i>
                        </p>

                    </section>


                    <!-- Daily skin check-in -->

                    <section class="checkin-card">

                        <img
                            src="./assets/images/skin-check-in.webp"
                            alt=""
                            class="checkin-image"
                        >

                        <div class="checkin-content">

                            <div class="checkin-eyebrow">

                                <i data-lucide="scan-face"></i>

                                <span>Daily skin check-in</span>

                            </div>

                            <h2>
                                How's your skin today?
                            </h2>

                            <p>
                                Track changes, add a photo
                                and note how it feels.
                            </p>

                            <a
                                href="${ROUTES.SKIN_SCAN}"
                                class="checkin-button"
                            >

                                Check in now

                                <i data-lucide="arrow-right"></i>

                            </a>

                        </div>

                    </section>


                    <!-- Skin concerns -->

                    <section class="home-section">

                        <div class="section-heading">

                            <h2>My skin concerns</h2>

                        </div>

                        <div class="concerns-carousel">

                            ${sortedConcerns.map(
                                concern => SkinConcernCard(concern)
                            ).join("")}

                        </div>

                    </section>


                    <!-- Daily routine -->

                    <section class="home-section">

                        <div class="section-heading">

                            <h2>Today's routine</h2>

                            <a
                                href="${ROUTES.JOURNAL}"
                                class="section-link"
                            >
                                View routine

                                <i data-lucide="arrow-right"></i>
                            </a>

                        </div>

                        <div class="routine-grid">

                            ${RoutineCard("am", JournalService.get(dayKey()).am.length > 0)}

                            ${RoutineCard("pm", JournalService.get(dayKey()).pm.length > 0)}

                        </div>

                    </section>


                    <!-- Skin barrier -->

                    <section class="home-section">

                        <div class="section-heading">

                            <h2>Your skin barrier</h2>

                        </div>

                        <a
                            href="${ROUTES.SKIN_SCAN}"
                            class="barrier-card"
                        >

                            <span class="barrier-icon">

                                <i data-lucide="shield-check"></i>

                            </span>

                            <div class="barrier-info">

                                <h3>Getting to know your skin</h3>

                                <p>Complete your first check-in.</p>

                            </div>

                            <i
                                data-lucide="chevron-right"
                                class="card-arrow"
                            ></i>

                        </a>

                    </section>


                    <!-- Skin coach -->

                    <section class="home-section">

                        <div class="section-heading">

                            <h2>Your skin coach</h2>

                        </div>

                        <a
                            href="${ROUTES.COACH}"
                            class="coach-card"
                        >

                            <span class="coach-icon">

                                <i data-lucide="lightbulb"></i>

                            </span>

                            <div class="coach-info">

                                <h3>Today's tip</h3>

                                <p>
                                    Start simple. A gentle routine
                                    is a lovely foundation for
                                    healthy skin.
                                </p>

                            </div>

                            <i
                                data-lucide="arrow-right"
                                class="card-arrow"
                            ></i>

                        </a>

                    </section>

                </div>

                ${BottomNav(ROUTES.HOME)}

            </div>
        `,

        mount(root) {

            const greeting = root.querySelector(
                "#home-greeting-title"
            );

            greeting.textContent =
                `${getGreeting(now)}, ${firstName}.`;

        }
    };
}