const crypto = require("node:crypto");
const COOKIE = "mission_session";
// Fixed shared password as requested; override in Vercel for better security.
const password = () => process.env.MISSION_PASSWORD || "mission2028";
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY;
const equal = (a, b) => {
  const h = (s) => crypto.createHash("sha256").update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};
const sign = (s) =>
  crypto
    .createHmac("sha256", key())
    .update("mission-session:" + password() + ":" + s)
    .digest("hex");
function issue() {
  const expiry = String(Date.now() + 12 * 60 * 60 * 1000);
  return expiry + "." + sign(expiry);
}
function authorized(req) {
  const cookie = (req.headers.cookie || "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(COOKIE + "="));
  if (!cookie) return false;
  const [expiry, sig, ...rest] = cookie.slice(COOKIE.length + 1).split(".");
  return (
    !rest.length &&
    /^\d+$/.test(expiry) &&
    Number(expiry) > Date.now() &&
    typeof sig === "string" &&
    equal(sig, sign(expiry))
  );
}
function sessionCookie(value, maxAge, req) {
  const secure =
    process.env.VERCEL || req.headers["x-forwarded-proto"] === "https";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}
function validState(s) {
  return (
    s &&
    s.version === 2 &&
    Array.isArray(s.months) &&
    Array.isArray(s.tech) &&
    Array.isArray(s.research) &&
    Array.isArray(s.admissions) &&
    Array.isArray(s.project) &&
    Array.isArray(s.logs) &&
    Array.isArray(s.history) &&
    s.topic &&
    typeof s.topic.title === "string" &&
    typeof s.topic.question === "string" &&
    Number.isFinite(s.hours)
  );
}
async function db(query, options = {}) {
    const apiKey = key();

    const url =
        process.env.SUPABASE_URL.replace(/\/$/, '') +
        '/rest/v1/mission_workspace' +
        query;

    const headers = {
        apikey: apiKey,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
        ...options.headers
    };

    // Compatibility with legacy service_role JWT keys
    if (!apiKey.startsWith('sb_secret_')) {
        headers.Authorization = 'Bearer ' + apiKey;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (!response.ok) {
        throw new Error(
            'Database request failed: ' + response.status
        );
    }

    return response.json();
}
async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const out = (status, data) => res.status(status).json(data);
  try {
    if (!key() || !process.env.SUPABASE_URL)
      return out(503, {
        error:
          "Backend not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
      });
    if (!["GET", "POST", "PUT", "DELETE"].includes(req.method))
      return out(405, { error: "Method not allowed" });
    if (req.method !== "GET") {
      const origin = req.headers.origin;
      if (origin && new URL(origin).host !== req.headers.host)
        return out(403, { error: "Invalid origin" });
      if (req.headers["x-mission-request"] !== "1")
        return out(403, { error: "Invalid request" });
    }
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (typeof b?.password !== "string" || !equal(b.password, password()))
        return out(401, { error: "Incorrect password" });
      res.setHeader("Set-Cookie", sessionCookie(issue(), 43200, req));
      return out(200, { ok: true });
    }
    if (req.method === "DELETE") {
      res.setHeader("Set-Cookie", sessionCookie("", 0, req));
      return out(200, { ok: true });
    }
    if (!authorized(req))
      return out(401, { error: "Unlock the dashboard first" });
    if (req.method === "GET") {
      const [row] = await db("?id=eq.1&select=state,revision,updated_at");
      if (!row) return out(503, { error: "Run schema.sql in Supabase first." });
      return out(200, row);
    }
    const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (
      !Number.isInteger(b?.revision) ||
      b.revision < 0 ||
      !validState(b.state) ||
      Buffer.byteLength(JSON.stringify(b.state)) > 1500000
    )
      return out(400, { error: "Invalid or oversized workspace data" });
    const rows = await db(`?id=eq.1&revision=eq.${b.revision}`, {
      method: "PATCH",
      body: JSON.stringify({
        state: b.state,
        revision: b.revision + 1,
        updated_at: new Date().toISOString(),
      }),
    });
    if (!rows.length)
      return out(409, {
        error:
          "Another device saved changes. Export your unsaved backup before refreshing.",
      });
    return out(200, {
      revision: rows[0].revision,
      updated_at: rows[0].updated_at,
    });
  } catch (e) {
    console.error("Mission API:", e.message);
    return out(500, {
      error:
        "Server or database unavailable. Check your configuration and try again.",
    });
  }
}
module.exports = handler;
