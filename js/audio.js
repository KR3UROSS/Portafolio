(() => {
    "use strict";

    const { $, register } = window.PortfolioApp;

    function initAmbientMusic() {
        const toggle = $("#audio-toggle");

        if (!toggle) return;

        const icon = $("i", toggle);
        const label = $(".audio-toggle-label", toggle);
        const AudioContextConstructor =
            window.AudioContext || window.webkitAudioContext;

        if (!icon || !label) return;

        if (!AudioContextConstructor) {
            toggle.disabled = true;
            toggle.setAttribute(
                "aria-label",
                "La música ambiental no está disponible en este navegador"
            );
            toggle.title = "La música ambiental no está disponible en este navegador";
            label.textContent = "NO DISP.";
            return;
        }

        const chordProgression = [
            [110, 164.81, 220, 277.18],
            [98, 146.83, 196, 246.94],
            [82.41, 123.47, 164.81, 196],
            [87.31, 130.81, 174.61, 220]
        ];
        const noteLevels = [0.3, 0.22, 0.16, 0.12];

        let audioContext = null;
        let masterGain = null;
        let oscillators = [];
        let chordIndex = 0;
        let chordTimer = null;
        let stopTimer = null;
        let isPlaying = false;

        function updateButton(isActive) {
            toggle.setAttribute("aria-pressed", String(isActive));
            toggle.setAttribute(
                "aria-label",
                isActive
                    ? "Silenciar música ambiental"
                    : "Activar música ambiental"
            );
            toggle.title = isActive
                ? "Silenciar música ambiental"
                : "Activar música ambiental";
            icon.className = isActive
                ? "fa-solid fa-volume-high"
                : "fa-solid fa-volume-xmark";
            label.textContent = isActive ? "MÚSICA ON" : "MÚSICA OFF";
        }

        function createAudioGraph() {
            audioContext = new AudioContextConstructor();
            masterGain = audioContext.createGain();
            masterGain.gain.value = 0;

            const filter = audioContext.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.value = 850;

            masterGain.connect(filter);
            filter.connect(audioContext.destination);

            oscillators = chordProgression[0].map((frequency, index) => {
                const oscillator = audioContext.createOscillator();
                const noteGain = audioContext.createGain();

                oscillator.type = "sine";
                oscillator.frequency.value = frequency;
                noteGain.gain.value = noteLevels[index];

                oscillator.connect(noteGain);
                noteGain.connect(masterGain);
                oscillator.start();

                return oscillator;
            });

            chordIndex = 0;
        }

        function playNextChord() {
            if (!audioContext || !isPlaying) return;

            chordIndex = (chordIndex + 1) % chordProgression.length;
            const nextChord = chordProgression[chordIndex];
            const now = audioContext.currentTime;

            oscillators.forEach((oscillator, index) => {
                oscillator.frequency.setTargetAtTime(
                    nextChord[index],
                    now,
                    2
                );
            });
        }

        async function startMusic() {
            if (stopTimer !== null) {
                window.clearTimeout(stopTimer);
                stopTimer = null;
            }

            if (!audioContext || audioContext.state === "closed") {
                createAudioGraph();
            }

            await audioContext.resume();

            isPlaying = true;
            masterGain.gain.setTargetAtTime(
                0.11,
                audioContext.currentTime,
                0.8
            );

            chordTimer = window.setInterval(playNextChord, 9000);
            updateButton(true);
        }

        function stopMusic() {
            isPlaying = false;

            if (chordTimer !== null) {
                window.clearInterval(chordTimer);
                chordTimer = null;
            }

            if (audioContext && masterGain) {
                const closingContext = audioContext;

                masterGain.gain.setTargetAtTime(
                    0,
                    audioContext.currentTime,
                    0.2
                );

                stopTimer = window.setTimeout(() => {
                    if (isPlaying || audioContext !== closingContext) return;

                    oscillators.forEach((oscillator) => oscillator.stop());
                    oscillators = [];
                    masterGain = null;
                    audioContext = null;
                    stopTimer = null;

                    closingContext.close().catch((error) => {
                        console.error("No se pudo cerrar el audio ambiental.", error);
                    });
                }, 900);
            }

            updateButton(false);
        }

        toggle.addEventListener("click", async () => {
            if (toggle.disabled) return;

            if (isPlaying) {
                stopMusic();
                return;
            }

            toggle.disabled = true;

            try {
                await startMusic();
            } catch (error) {
                stopMusic();
                label.textContent = "ERROR";
                toggle.setAttribute(
                    "aria-label",
                    "No se pudo iniciar la música ambiental"
                );
                toggle.title = "No se pudo iniciar la música ambiental";
                console.error("No se pudo iniciar la música ambiental.", error);
            } finally {
                toggle.disabled = false;
            }
        });

        updateButton(false);
    }

    register(initAmbientMusic);
})();
