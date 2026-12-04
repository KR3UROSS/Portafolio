(() => {
    "use strict";

    const { $, $$, register } = window.PortfolioApp;

    const EMAILJS_PUBLIC_KEY = "iuwbZQsT-zZyxVfFZ";
    const EMAILJS_SERVICE_ID = "service_n4fv56t";
    const EMAILJS_TEMPLATE_ID = "template_bsrrq6w";

    function initContactForm() {
        const form = $("#contactForm");
        const feedback = $("#form-feedback");

        if (!form || !feedback) return;

        const feedbackText = $("span", feedback);
        const fields = $$("input, textarea", form);

        if (!feedbackText) return;

        const feedbackIcon = $("i", feedback);
        const submitButton = $('button[type="submit"]', form);
        const submitButtonText = submitButton
            ? $("span", submitButton)
            : null;

        if (window.emailjs) {
            window.emailjs.init({
                publicKey: EMAILJS_PUBLIC_KEY
            });
        }

        function showFeedback(message, isError = false) {
            feedbackText.textContent = message;
            feedback.classList.toggle("error", isError);
            feedback.hidden = false;

            if (feedbackIcon) {
                feedbackIcon.classList.toggle(
                    "fa-circle-check",
                    !isError
                );
                feedbackIcon.classList.toggle(
                    "fa-circle-exclamation",
                    isError
                );
            }
        }

        function validateField(field) {
            const errorMessage = field.parentElement.querySelector(
                ".field-error"
            );

            const isValid = field.checkValidity();

            field.classList.toggle("invalid", !isValid);
            field.setAttribute("aria-invalid", String(!isValid));

            if (errorMessage) {
                if (field.validity.valueMissing) {
                    errorMessage.textContent =
                        "Este campo es obligatorio.";
                } else if (field.validity.typeMismatch) {
                    errorMessage.textContent =
                        "Introduce un correo electrónico válido.";
                } else if (field.validity.tooShort) {
                    errorMessage.textContent =
                        `Introduce al menos ${field.minLength} caracteres.`;
                } else {
                    errorMessage.textContent = "";
                }
            }

            return isValid;
        }

        fields.forEach((field) => {
            field.addEventListener("input", () => {
                validateField(field);
                feedback.hidden = true;
            });

            field.addEventListener("blur", () => {
                if (field.value.trim() !== "") {
                    validateField(field);
                }
            });
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            feedback.hidden = true;

            let isValid = true;

            fields.forEach((field) => {
                const fieldIsValid = validateField(field);

                if (!fieldIsValid) {
                    isValid = false;
                }
            });

            if (!isValid) {
                form.querySelector(".invalid")?.focus();
                return;
            }

            const name = $("#name", form).value.trim();
            const originalButtonText = submitButtonText?.textContent;

            if (!window.emailjs) {
                showFeedback(
                    "El servicio de envío no está disponible. Inténtalo más tarde.",
                    true
                );
                return;
            }

            if (submitButton) {
                submitButton.disabled = true;
            }
            if (submitButtonText) {
                submitButtonText.textContent = "Enviando...";
            }

            try {
                await window.emailjs.sendForm(
                    EMAILJS_SERVICE_ID,
                    EMAILJS_TEMPLATE_ID,
                    form
                );

                showFeedback(`¡Gracias, ${name}! Tu mensaje se envió correctamente.`);
                form.reset();

                fields.forEach((field) => {
                    field.classList.remove("invalid");
                    field.setAttribute("aria-invalid", "false");

                    const errorMessage =
                        field.parentElement.querySelector(".field-error");

                    if (errorMessage) {
                        errorMessage.textContent = "";
                    }
                });
            } catch (error) {
                console.error("Error al enviar el mensaje con EmailJS:", error);
                showFeedback(
                    "No se pudo enviar tu mensaje. Inténtalo de nuevo más tarde.",
                    true
                );
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                }
                if (submitButtonText) {
                    submitButtonText.textContent = originalButtonText;
                }
            }

            feedback.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        });
    }

    register(initContactForm);
})();
