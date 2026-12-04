(() => {
    "use strict";

    const { $, $$, register } = window.PortfolioApp;

    function initMobileMenu() {
        const menuToggle = $("#menuToggle");
        const navLinks = $("#navLinks");

        if (!menuToggle || !navLinks) return;

        const menuIcon = $("i", menuToggle);

        function closeMenu() {
            navLinks.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Abrir menú");

            if (menuIcon) {
                menuIcon.className = "fa-solid fa-bars";
            }
        }

        function toggleMenu() {
            const isOpen = navLinks.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Cerrar menú" : "Abrir menú"
            );

            if (menuIcon) {
                menuIcon.className = isOpen
                    ? "fa-solid fa-xmark"
                    : "fa-solid fa-bars";
            }
        }

        menuToggle.addEventListener("click", toggleMenu);

        $$(".nav-link", navLinks).forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        document.addEventListener("click", (event) => {
            const clickedInsideMenu =
                navLinks.contains(event.target) ||
                menuToggle.contains(event.target);

            if (!clickedInsideMenu) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 760) {
                closeMenu();
            }
        });
    }

    register(initMobileMenu);
})();
