
const crypto = require("crypto");

const COOKIE_NAME = "tce_admin_session";
const SESSION_DURATION = 8 * 60 * 60; // 8 hours

function sign(value) {
    return crypto
        .createHmac("sha256", process.env.SESSION_SECRET)
        .update(value)
        .digest("base64url");
}

function safeEqual(a, b) {
    const first = Buffer.from(a);
    const second = Buffer.from(b);

    return first.length === second.length &&
        crypto.timingSafeEqual(first, second);
}

function createSession(res) {
    const payload = Buffer.from(JSON.stringify({
        expires: Date.now() + SESSION_DURATION * 1000
    })).toString("base64url");

    const signature = sign(payload);

    res.setHeader("Set-Cookie",
        `${COOKIE_NAME}=${payload}.${signature}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_DURATION}`
    );
}

function verifySession(req) {
    const cookieHeader = req.headers.cookie || "";

    const cookies = cookieHeader.split(";").map(item => item.trim());

    const sessionCookie = cookies.find(item =>
        item.startsWith(COOKIE_NAME + "=")
    );

    if (!sessionCookie) return false;

    const value = sessionCookie.substring(COOKIE_NAME.length + 1);
    const parts = value.split(".");

    if (parts.length !== 2) return false;

    const [payload, signature] = parts;

    if (!safeEqual(signature, sign(payload))) return false;

    try {
        const session = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8")
        );

        return Number.isFinite(session.expires) &&
            session.expires > Date.now();
    } catch {
        return false;
    }
}

function clearSession(res) {
    res.setHeader("Set-Cookie",
        `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`
    );
}

module.exports = {
    createSession,
    verifySession,
    clearSession
};
