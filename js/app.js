
/* =========================================
   TCE PLACEMENT HUB - COMMON APPLICATION JS
   ========================================= */


/* 1. COMMON JSON DATA LOADER */

async function loadJSON(filePath) {

    try {

        const response = await fetch(filePath);

        if (!response.ok) {
            throw new Error(
                `Failed to load ${filePath}. Status: ${response.status}`
            );
        }

        const data = await response.json();

        return data;

    } catch (error) {

        console.error("JSON Loading Error:", error);

        throw error;

    }
}


/* 2. DISPLAY ERROR MESSAGE */

function displayError(containerId, message) {

    const container = document.getElementById(containerId);

    if (container) {

        container.innerHTML = "";

        const errorMessage = document.createElement("p");

        errorMessage.textContent = message;

        errorMessage.style.color = "#dc2626";

        errorMessage.style.padding = "15px";

        container.appendChild(errorMessage);

    }
}


/* 3. FORMAT DATE */

function formatDate(dateValue) {

    if (!dateValue) {
        return "Date not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return String(dateValue);
    }

    return date.toLocaleDateString("en-IN", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });

}


/* 4. COMMON SEARCH FUNCTION */

function searchItems(items, searchText, fields) {

    const searchValue = String(searchText || "")
        .toLowerCase()
        .trim();

    if (!searchValue) {
        return items;
    }

    return items.filter(item => {

        return fields.some(field => {

            const value = item[field];

            if (Array.isArray(value)) {

                return value.some(element =>
                    String(element)
                        .toLowerCase()
                        .includes(searchValue)
                );

            }

            return String(value || "")
                .toLowerCase()
                .includes(searchValue);

        });

    });

}


/* 5. COMMON DROPDOWN OPTION CREATOR */

function populateDropdown(selectElement, values, defaultText = "All") {

    if (!selectElement) {
        return;
    }

    // Clear existing options.

    selectElement.innerHTML = "";

    // Create default option.

    const defaultOption = document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent = defaultText;

    selectElement.appendChild(defaultOption);


    // Create unique, sorted options.

    [...new Set(values)]

        .filter(value => value !== null && value !== undefined && value !== "")

        .map(value => String(value))

        .sort()

        .forEach(value => {

            const option = document.createElement("option");

            option.value = value;

            option.textContent = value;

            selectElement.appendChild(option);

        });

}
