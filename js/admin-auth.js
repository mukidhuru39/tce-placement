
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("adminLoginForm");

    if (!loginForm) {
        console.error("Admin login form not found.");
        return;
    }

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const username = document
            .getElementById("adminUsername").value.trim();

        const password = document
            .getElementById("adminPassword").value;

        const message = document
            .getElementById("adminLoginMessage");

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        if (message) {
            message.textContent = "Verifying credentials...";
            message.style.color = "#2563eb";
        }

        try {

            const response = await fetch("/api/admin-login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const responseText = await response.text();

            console.log("API Status:", response.status);
            console.log("API Response:", responseText);

            let result;

            try {
                result = JSON.parse(responseText);
            } catch {
                throw new Error(
                    "Invalid server response. HTTP Status: " +
                    response.status
                );
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Login failed."
                );
            }

            window.location.href = "/admin-dashboard.html";

        } catch (error) {

            console.error("Admin Login Error:", error);

            if (message) {
                message.textContent = error.message;
                message.style.color = "#dc2626";
            } else {
                alert(error.message);
            }

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });

});
