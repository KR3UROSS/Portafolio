(() => {
    "use strict";

    const $ = (selector, scope = document) =>
        scope.querySelector(selector);

    const $$ = (selector, scope = document) =>
        [...scope.querySelectorAll(selector)];

    const initializers = [];

    window.PortfolioApp = {
        $,
        $$,
        register(initializer) {
            initializers.push(initializer);
        }
    };

    document.addEventListener("DOMContentLoaded", () => {
        initializers.forEach((initialize) => initialize());
        console.log("Portfolio KR3UROSS: sistema inicializado correctamente.");
    });
})();
