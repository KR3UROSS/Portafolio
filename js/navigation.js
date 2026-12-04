(() => {
    "use strict";

    const { $, $$, register } = window.PortfolioApp;

    function initNavigation() {
        const navbar = $("#navbar");
        const links = $$(".nav-links .nav-link[href^='#']");

        const sections = links
            .map((link) => {
                const id = link.getAttribute("href");
                return $(id);
            })
            .filter(Boolean);

        if (!links.length || !sections.length) return;

        function updateNavigation() {
            const activationPoint = Math.min(
                window.innerHeight * 0.35,
                220
            );

            let currentSection = sections[0];

            sections.forEach((section) => {
                const position = section.getBoundingClientRect();

                if (position.top <= activationPoint) {
                    currentSection = section;
                }
            });

            const reachedBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 5;

            if (reachedBottom) {
                currentSection = sections[sections.length - 1];
            }

            links.forEach((link) => {
                const isActive =
                    link.getAttribute("href") === `#${currentSection.id}`;

                link.classList.toggle("active", isActive);

                if (isActive) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });

            navbar?.classList.toggle(
                "is-scrolled",
                window.scrollY > 20
            );
        }

        window.addEventListener("scroll", updateNavigation, {
            passive: true
        });

        window.addEventListener("resize", updateNavigation);
        updateNavigation();

        links.forEach((link) => {
            link.addEventListener("click", () => {
                requestAnimationFrame(updateNavigation);
            });
        });
    }

    register(initNavigation);
})();
