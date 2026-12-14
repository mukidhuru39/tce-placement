
document.addEventListener("DOMContentLoaded", async function () {

    let companies = [];

    // =====================================
    // DOM ELEMENTS
    // =====================================

    const companyTableBody =
        document.getElementById("companyTableBody");

    const companyForm =
        document.getElementById("companyForm");

    const companyFormContainer =
        document.getElementById("companyFormContainer");

    const companyFormTitle =
        document.getElementById("companyFormTitle");


    // =====================================
    // HELPER FUNCTIONS
    // =====================================

    function getValue(id) {
        return document.getElementById(id)?.value?.trim() || "";
    }

    function setValue(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.value = value ?? "";
        }
    }

    function toList(id) {
        return getValue(id)
            .split(",")
            .map(item => item.trim())
            .filter(Boolean);
    }

    function fromList(value) {
        return Array.isArray(value)
            ? value.join(", ")
            : "";
    }


    // =====================================
    // LOAD COMPANY DATA
    // =====================================

    async function loadCompanies() {

        if (!companyTableBody) return;

        try {

            const response = await fetch(
                "data/companies.json",
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error("Unable to load companies.json");
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Invalid company JSON format");
            }

            companies = data;

            renderCompanies();
            updateCompanyCount();

        } catch (error) {

            console.error("Company loading error:", error);

            companyTableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        Unable to load companies.
                        Check data/companies.json.
                    </td>
                </tr>
            `;

        }
    }


    // =====================================
    // DISPLAY COMPANY TABLE
    // =====================================

    function renderCompanies() {

        if (!companyTableBody) return;

        companyTableBody.innerHTML = "";

        if (companies.length === 0) {

            companyTableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        No companies available.
                    </td>
                </tr>
            `;

            return;
        }

        companies.forEach((company, index) => {

            const row = document.createElement("tr");

            const values = [
                company.name || "",
                company.industry || "",
                fromList(company.departments),
                fromList(company.roles)
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            const actionsCell = document.createElement("td");

            actionsCell.className = "company-row-actions";

            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.dataset.action = "edit";
            editButton.dataset.index = index;

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.dataset.action = "delete";
            deleteButton.dataset.index = index;

            actionsCell.append(editButton, deleteButton);

            row.appendChild(actionsCell);

            companyTableBody.appendChild(row);

        });

    }


    // =====================================
    // UPDATE DASHBOARD COUNT
    // =====================================

    function updateCompanyCount() {

        const countElement =
            document.getElementById("companyCount");

        if (countElement) {
            countElement.textContent = companies.length;
        }

    }


    // =====================================
    // ADD COMPANY
    // =====================================

    const addCompanyBtn =
        document.getElementById("addCompanyBtn");

    if (addCompanyBtn) {

        addCompanyBtn.addEventListener("click", function () {

            companyForm.reset();

            setValue("companyId", "");

            companyFormTitle.textContent = "Add New Company";

            companyFormContainer.hidden = false;

            document.getElementById("companyName")?.focus();

        });

    }


    // =====================================
    // CANCEL FORM
    // =====================================

    const cancelCompanyBtn =
        document.getElementById("cancelCompanyBtn");

    if (cancelCompanyBtn) {

        cancelCompanyBtn.addEventListener("click", function () {

            companyForm.reset();

            companyFormContainer.hidden = true;

        });

    }


    // =====================================
    // SAVE COMPANY
    // =====================================

    if (companyForm) {

        companyForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = getValue("companyName");

            if (!name) {
                alert("Please enter a company name.");
                return;
            }

            const id = getValue("companyId") ||
                name.toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "");

            const company = {

                id: id,

                name: name,

                industry: getValue("companyIndustry"),

                website: getValue("companyWebsite"),

                description: getValue("companyDescription"),

                roles: toList("companyRoles"),

                departments: toList("companyDepartments"),

                rounds: toList("companyRounds"),

                topics: toList("companyTopics"),

                skills: toList("companySkills")

            };

            const existingIndex =
                companies.findIndex(item => item.id === id);

            if (existingIndex >= 0) {

                companies[existingIndex] = company;

            } else {

                companies.push(company);

            }

            renderCompanies();

            updateCompanyCount();

            companyForm.reset();

            companyFormContainer.hidden = true;

            alert(
                "Company saved in the current browser session. " +
                "Export the JSON file to keep your changes."
            );

        });

    }


    // =====================================
    // EDIT AND DELETE COMPANY
    // =====================================

    if (companyTableBody) {

        companyTableBody.addEventListener("click", function (event) {

            const button = event.target.closest(
                "button[data-action]"
            );

            if (!button) return;

            const index = Number(button.dataset.index);

            const company = companies[index];

            if (!company) return;


            // EDIT

            if (button.dataset.action === "edit") {

                setValue("companyId", company.id);

                setValue("companyName", company.name);

                setValue("companyIndustry", company.industry);

                setValue("companyWebsite", company.website);

                setValue("companyDescription", company.description);

                setValue("companyRoles", fromList(company.roles));

                setValue(
                    "companyDepartments",
                    fromList(company.departments)
                );

                setValue("companyRounds", fromList(company.rounds));

                setValue("companyTopics", fromList(company.topics));

                setValue("companySkills", fromList(company.skills));

                companyFormTitle.textContent = "Edit Company";

                companyFormContainer.hidden = false;

            }


            // DELETE

            if (button.dataset.action === "delete") {

                const confirmDelete = confirm(
                    `Are you sure you want to delete ${company.name}?`
                );

                if (confirmDelete) {

                    companies.splice(index, 1);

                    renderCompanies();

                    updateCompanyCount();

                }

            }

        });

    }


    // =====================================
    // EXPORT COMPANIES JSON
    // =====================================

    const exportCompaniesBtn =
        document.getElementById("exportCompaniesBtn");

    if (exportCompaniesBtn) {

        exportCompaniesBtn.addEventListener("click", function () {

            const jsonData = JSON.stringify(
                companies,
                null,
                4
            );

            const blob = new Blob(
                [jsonData],
                { type: "application/json" }
            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download = "companies.json";

            document.body.appendChild(link);

            link.click();

            link.remove();

            URL.revokeObjectURL(url);

        });

    }


    // =====================================
    // LOAD OTHER DASHBOARD COUNTS
    // =====================================

    const datasets = [

        {
            url: "data/alumni.json",
            element: "alumniCount"
        },

        {
            url: "data/industry-updates.json",
            element: "updateCount"
        },

        {
            url: "data/resources.json",
            element: "resourceCount"
        }

    ];

    for (const dataset of datasets) {

        try {

            const response = await fetch(
                dataset.url,
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error(`Unable to load ${dataset.url}`);
            }

            const data = await response.json();

            const element =
                document.getElementById(dataset.element);

            if (element) {

                element.textContent = Array.isArray(data)
                    ? data.length
                    : Object.keys(data).length;

            }

        } catch (error) {

            console.error(error);

            const element =
                document.getElementById(dataset.element);

            if (element) {
                element.textContent = "—";
            }

        }

    }


    // INITIAL DATA LOAD
    await loadCompanies();

});
