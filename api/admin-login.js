
const { createSession } = require("./_auth");

module.exports = async (req, res) => {

    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed"
        });
    }

    try {
        const { username, password } = req.body || {};

        const expectedUsername = "admin";
        const expectedPassword = process.env.ADMIN_PASSWORD;

        if (!expectedPassword) {
            return res.status(500).json({
                success: false,
                message: "Admin password is not configured."
            });
        }

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            username !== expectedUsername ||
            password.length !== expectedPassword.length ||
            !require("crypto").timingSafeEqual(
                Buffer.from(password),
                Buffer.from(expectedPassword)
            )
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        if (!process.env.SESSION_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Session secret is not configured."
            });
        }

        createSession(res);

        return res.status(200).json({
            success: true,
            message: "Login successful."
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process login."
        });
    }
};
