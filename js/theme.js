(() => {
    "use strict";

    const { $, register } = window.PortfolioApp;
    const THEME_KEY = "keury-portfolio-theme";

    function initTheme() {
        const toggle = $("#theme-toggle");
        const icon = $("#theme-icon");

        if (!toggle || !icon) return;

        let theme = localStorage.getItem(THEME_KEY) === "light"
            ? "light"
            : "dark";

        function applyTheme(nextTheme) {
            theme = nextTheme;

            document.documentElement.dataset.theme = theme;
            document.documentElement.style.colorScheme = theme;

            const themeColor = $('meta[name="theme-color"]');

            if (themeColor) {
                themeColor.setAttribute(
                    "content",
                    theme === "dark" ? "#0B0F14" : "#F1F4F7"
                );
            }

            localStorage.setItem(THEME_KEY, theme);

            const isDark = theme === "dark";

            icon.className = isDark
                ? "fa-solid fa-sun"
                : "fa-solid fa-moon";

            toggle.setAttribute(
                "aria-label",
                isDark
                    ? "Cambiar a tema claro"
                    : "Cambiar a tema oscuro"
            );

            toggle.setAttribute("aria-pressed", String(!isDark));
        }

        toggle.addEventListener("click", () => {
            applyTheme(theme === "dark" ? "light" : "dark");
        });

        applyTheme(theme);
    }

    register(initTheme);
})();
