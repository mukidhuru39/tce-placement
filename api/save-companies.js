
const { verifySession } = require("./_auth");

module.exports = async (req, res) => {

    // Only POST requests are allowed
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed"
        });
    }

    try {

        // Verify admin login session
        if (!verifySession(req)) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. Please log in again."
            });
        }

        const companies = req.body?.companies;

        if (!Array.isArray(companies)) {
            return res.status(400).json({
                success: false,
                message: "Invalid companies data."
            });
        }

        // GitHub configuration
        const owner = process.env.GITHUB_OWNER;
        const repo = process.env.GITHUB_REPO;
        const branch = process.env.GITHUB_BRANCH || "main";
        const token = process.env.GITHUB_TOKEN;

        if (!owner || !repo || !token) {
            return res.status(500).json({
                success: false,
                message: "GitHub configuration is incomplete."
            });
        }

        const filePath = "data/companies.json";

        const apiUrl =
            `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;

        // Get existing file SHA
        const fileResponse = await fetch(
            `${apiUrl}?ref=${encodeURIComponent(branch)}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28"
                }
            }
        );

        if (!fileResponse.ok) {
            throw new Error(
                "Unable to access companies.json in GitHub."
            );
        }

        const fileData = await fileResponse.json();

        // Convert updated data to Base64
        const jsonContent = JSON.stringify(companies, null, 4);

        const encodedContent = Buffer
            .from(jsonContent, "utf8")
            .toString("base64");

        // Update GitHub file
        const updateResponse = await fetch(apiUrl, {
            method: "PUT",

            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/vnd.github+json",
                "Content-Type": "application/json",
                "X-GitHub-Api-Version": "2022-11-28"
            },

            body: JSON.stringify({
                message: "Update company information from admin dashboard",
                content: encodedContent,
                sha: fileData.sha,
                branch: branch
            })
        });

        const updateData = await updateResponse.json();

        if (!updateResponse.ok) {
            console.error("GitHub update failed:", updateData.message);

            return res.status(500).json({
                success: false,
                message: "GitHub could not save the company information."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Company information saved successfully to GitHub."
        });

    } catch (error) {

        console.error("Save companies error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to save company information."
        });

    }
};
