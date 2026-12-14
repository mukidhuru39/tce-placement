
/* =========================================
   TCE PLACEMENT HUB - COMPANIES
   ========================================= */

let allCompanies = [];


/* 1. LOAD COMPANIES FROM JSON */

async function loadCompanies() {

    const container = document.getElementById("companyContainer");

    try {

        allCompanies = await loadJSON("data/companies.json");

        if (!Array.isArray(allCompanies)) {
            throw new Error("companies.json must contain an array.");
        }

        // Populate industry dropdown.
        populateIndustryFilter();

        // Display all companies.
        displayCompanies(allCompanies);

    } catch (error) {

        console.error("Company Loading Error:", error);

        displayError(
            "companyContainer",
            "Unable to load company information. Please check companies.json."
        );

    }

}


/* 2. POPULATE INDUSTRY FILTER */

function populateIndustryFilter() {

    const industryFilter = document.getElementById("industryFilter");

    if (!industryFilter) return;

    const industries = allCompanies.map(
        company => company.industry
    );

    populateDropdown(
        industryFilter,
        industries,
        "All Industries"
    );

}


/* 3. DISPLAY COMPANY CARDS */

function displayCompanies(companies) {

    const container = document.getElementById("companyContainer");

    const noResults = document.getElementById("noCompanies");

    const companyCount = document.getElementById("companyCount");

    if (!container) return;

    container.innerHTML = "";

    if (companyCount) {
        companyCount.textContent =
            `Showing ${companies.length} companies`;
    }

    if (noResults) {
        noResults.style.display =
            companies.length === 0 ? "block" : "none";
    }

    companies.forEach(company => {

        const card = document.createElement("div");

        card.className = "company-card";


        // Company name

        const name = document.createElement("h3");

        name.textContent = company.name || "Company";


        // Industry

        const industry = document.createElement("p");

        industry.className = "company-industry";

        industry.textContent =
            company.industry || "Industry not specified";


        // Description

        const description = document.createElement("p");

        description.textContent =
            company.description || "No description available.";


        // Available roles

        const rolesHeading = document.createElement("h4");

        rolesHeading.textContent = "Job Roles";


        const roles = document.createElement("p");

        roles.textContent =
            Array.isArray(company.roles)
                ? company.roles.join(", ")
                : "Roles not available";


        // View details link

        const details = document.createElement("a");

        details.className = "view-details";

        details.textContent = "View Details";

        details.href =
            `company.html?id=${encodeURIComponent(company.id)}`;


        // Add elements to card

        card.append(
            name,
            industry,
            description,
            rolesHeading,
            roles,
            details
        );

        container.appendChild(card);

    });

}


/* 4. SEARCH AND FILTER COMPANIES */

function filterCompanies() {

    const searchInput = document.getElementById("companySearch");

    const industryFilter = document.getElementById("industryFilter");

    const searchText = searchInput
        ? searchInput.value
        : "";

    const selectedIndustry = industryFilter
        ? industryFilter.value
        : "";


    // Search company records.

    let filteredCompanies = searchItems(
        allCompanies,
        searchText,
        [
            "name",
            "industry",
            "description",
            "roles",
            "departments"
        ]
    );


    // Apply industry filter.

    if (selectedIndustry !== "") {

        filteredCompanies = filteredCompanies.filter(company =>
            company.industry === selectedIndustry
        );

    }


    // Display filtered companies.

    displayCompanies(filteredCompanies);

}


/* 5. INITIALIZE COMPANY PAGE */

document.addEventListener("DOMContentLoaded", function() {

    const searchInput = document.getElementById("companySearch");

    const industryFilter = document.getElementById("industryFilter");

    if (searchInput) {
        searchInput.addEventListener("input", filterCompanies);
    }

    if (industryFilter) {
        industryFilter.addEventListener("change", filterCompanies);
    }

    loadCompanies();

});
