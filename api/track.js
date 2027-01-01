const allowedOrigin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : null;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (allowedOrigin && req.headers.origin && req.headers.origin !== allowedOrigin) {
    return res.status(403).json({ error: "Origin not allowed" });
  }

  const { visitorId, path, referrer } = req.body || {};
  if (typeof visitorId !== "string" || visitorId.length < 8 || visitorId.length > 100) {
    return res.status(400).json({ error: "Invalid visitor identifier" });
  }
  if (typeof path !== "string" || path.length > 300 || !path.startsWith("/")) {
    return res.status(400).json({ error: "Invalid path" });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return res.status(503).json({ error: "Analytics is not configured" });

  try {
    const response = await fetch(new URL("/rest/v1/portfolio_visits", supabaseUrl), {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        visitor_id: visitorId,
        path,
        referrer: typeof referrer === "string" ? referrer.slice(0, 180) : "direct",
        country: typeof req.headers["x-vercel-ip-country"] === "string" ? req.headers["x-vercel-ip-country"].slice(0, 2) : null
      })
    });
    if (!response.ok) throw new Error(await response.text());
    return res.status(204).end();
  } catch (error) {
    console.error("Visitor tracking failed:", error.message);
    return res.status(500).json({ error: "Could not record visit" });
  }
};
