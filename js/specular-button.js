(() => {
    "use strict";

    const { $, register } = window.PortfolioApp;

    function initSpecularButton() {
        const button = $(".hero-actions .button-specular");

        if (!button) return;

        const proximity = 250;
        const idleIntensity = 0.35;

        function setLight(x, y, intensity) {
            button.style.setProperty("--specular-x", `${x}px`);
            button.style.setProperty("--specular-y", `${y}px`);
            button.style.setProperty(
                "--specular-intensity",
                String(intensity)
            );
            button.classList.toggle(
                "is-specular-active",
                intensity > idleIntensity
            );
        }

        function resetLight() {
            button.style.removeProperty("--specular-x");
            button.style.removeProperty("--specular-y");
            button.style.removeProperty("--specular-intensity");
            button.classList.remove("is-specular-active");
        }

        function getClosestEdge(rect, clientX, clientY) {
            const x = clientX - rect.left;
            const y = clientY - rect.top;
            const closestX = Math.min(Math.max(x, 0), rect.width);
            const closestY = Math.min(Math.max(y, 0), rect.height);

            if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
                return { x: closestX, y: closestY };
            }

            const edges = [
                { distance: closestX, x: 0, y: closestY },
                { distance: rect.width - closestX, x: rect.width, y: closestY },
                { distance: closestY, x: closestX, y: 0 },
                { distance: rect.height - closestY, x: closestX, y: rect.height }
            ];

            return edges.reduce((nearest, edge) =>
                edge.distance < nearest.distance ? edge : nearest
            );
        }

        function handlePointerMove(event) {
            if (event.pointerType === "touch") return;

            const rect = button.getBoundingClientRect();
            const distanceX = Math.max(
                rect.left - event.clientX,
                0,
                event.clientX - rect.right
            );
            const distanceY = Math.max(
                rect.top - event.clientY,
                0,
                event.clientY - rect.bottom
            );
            const distance = Math.hypot(distanceX, distanceY);

            if (distance > proximity) {
                resetLight();
                return;
            }

            const edge = getClosestEdge(rect, event.clientX, event.clientY);
            const intensity =
                idleIntensity +
                (1 - idleIntensity) * (1 - distance / proximity);

            setLight(edge.x, edge.y, intensity);
        }

        function focusButton() {
            const rect = button.getBoundingClientRect();
            setLight(rect.width / 2, 0, 1);
        }

        window.addEventListener("pointermove", handlePointerMove, {
            passive: true
        });
        button.addEventListener("focus", focusButton);
        button.addEventListener("blur", resetLight);
    }

    register(initSpecularButton);
})();
