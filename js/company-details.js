
/* =========================================
   TCE PLACEMENT HUB - COMPANY DETAILS
   ========================================= */

async function loadCompanyDetails() {
    const params = new URLSearchParams(window.location.search);
    const companyId = params.get("id");

    try {
        const companies = await loadJSON("data/companies.json");

        if (!Array.isArray(companies)) {
            throw new Error("Invalid companies.json format.");
        }

        const company = companies.find(item => item.id === companyId);

        if (!company) {
            document.getElementById("companyName").textContent = "Company Not Found";

            document.getElementById("companyDescription").textContent =
                "The requested company does not exist. Please return to the dashboard.";

            document.getElementById("companyIndustry").textContent = "-";
            document.getElementById("companyWebsite").style.display = "none";

            document.querySelectorAll(".section").forEach(section => {
                section.style.display = "none";
            });

            return;
        }

        // Basic company information
        document.getElementById("companyName").textContent =
            company.name || "Company";

        document.getElementById("companyDescription").textContent =
            company.description || "Description not available.";

        document.getElementById("companyIndustry").textContent =
            company.industry || "Not specified";

        // Official website
        const websiteLink = document.getElementById("companyWebsite");

        if (company.website) {
            websiteLink.href = company.website;
        } else {
            websiteLink.style.display = "none";
        }

        // Job roles
        const rolesContainer = document.getElementById("rolesContainer");
        rolesContainer.innerHTML = "";

        if (Array.isArray(company.roles) && company.roles.length > 0) {
            company.roles.forEach(role => {
                const roleCard = document.createElement("div");
                roleCard.className = "role-card";

                const title = document.createElement("h4");
                const description = document.createElement("p");

                if (typeof role === "string") {
                    title.textContent = role;
                    description.textContent =
                        "Explore the required skills and preparation topics for this role.";
                } else {
                    title.textContent = role.title || "Job Role";
                    description.textContent =
                        role.description || "Description not available.";
                }

                roleCard.append(title, description);
                rolesContainer.appendChild(roleCard);
            });
        } else {
            rolesContainer.textContent = "Job roles not available.";
        }

        // Common function to display list items
        function displayList(containerId, items) {
            const container = document.getElementById(containerId);
            container.innerHTML = "";

            if (!Array.isArray(items) || items.length === 0) {
                const li = document.createElement("li");
                li.textContent = "Information not available.";
                container.appendChild(li);
                return;
            }

            items.forEach(item => {
                const li = document.createElement("li");
                li.textContent = item;
                container.appendChild(li);
            });
        }

        // Recruitment rounds, topics and skills
        displayList("roundsContainer", company.rounds);
        displayList("topicsContainer", company.topics);
        displayList("skillsContainer", company.skills);

    } catch (error) {
        console.error("Company Details Error:", error);

        document.getElementById("companyName").textContent =
            "Unable to Load Company";

        document.getElementById("companyDescription").textContent =
            "Please check your company JSON file and try again.";
    }
}

// Load company details when page opens
document.addEventListener("DOMContentLoaded", loadCompanyDetails);
