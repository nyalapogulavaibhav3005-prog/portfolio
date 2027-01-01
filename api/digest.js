function dateInIndia(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function startOfIndiaDayUtc(date) {
  const [year, month, day] = dateInIndia(date).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day) - 330 * 60 * 1000);
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).send("Method not allowed");
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).send("Unauthorized");

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, DIGEST_TO_EMAIL, EMAIL_FROM } = process.env;
  if (![SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, DIGEST_TO_EMAIL, EMAIL_FROM].every(Boolean)) {
    return res.status(503).send("Daily digest is not fully configured");
  }

  try {
    const now = new Date();
    const start = startOfIndiaDayUtc(now);
    const params = new URLSearchParams({
      select: "visitor_id,path,referrer,visited_at",
      visited_at: `gte.${start.toISOString()}`,
      order: "visited_at.asc",
      limit: "10000"
    });
    const visitsResponse = await fetch(new URL(`/rest/v1/portfolio_visits?${params}`, SUPABASE_URL), {
      headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` }
    });
    if (!visitsResponse.ok) throw new Error(`Supabase query failed: ${await visitsResponse.text()}`);
    const visits = await visitsResponse.json();

    const uniqueVisitors = new Set(visits.map(v => v.visitor_id)).size;
    const countBy = (key) => visits.reduce((map, visit) => {
      const value = visit[key] || "Unknown";
      map.set(value, (map.get(value) || 0) + 1);
      return map;
    }, new Map());
    const topRows = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const list = (rows) => rows.length ? rows.map(([name, count]) => `<li style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid #263c2b"><span>${escapeHtml(name)}</span><strong>${count}</strong></li>`).join("") : "<li>No recorded visits</li>";
    const countries = topRows(countBy("country")).filter(([name]) => name !== "Unknown");
    const hourly = new Map();
    visits.forEach(visit => {
      const hour = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(new Date(visit.visited_at));
      hourly.set(hour, (hourly.get(hour) || 0) + 1);
    });
    const hourlySummary = [...hourly.entries()].sort((a,b) => a[0].localeCompare(b[0])).map(([hour,count]) => `${hour}:00 (${count})`).join(" · ") || "No recorded visits";
    const dateLabel = dateInIndia(now);
    const html = `<!doctype html><html><body style="margin:0;background:#08100b;color:#e8eee8;font-family:Arial,sans-serif;padding:28px"><main style="max-width:620px;margin:auto;background:#101a13;border:1px solid #263c2b;border-radius:12px;padding:28px"><p style="color:#9df2ad;font-size:12px;letter-spacing:2px">PORTFOLIO ANALYTICS</p><h1 style="font-size:25px;margin:8px 0">Daily visitor digest</h1><p style="color:#aab7ad">Report for ${dateLabel} (India Standard Time)</p><div style="display:flex;gap:12px;margin:24px 0"><div style="flex:1;background:#17251a;padding:18px;border-radius:8px"><div style="color:#9eafa2;font-size:12px">PAGE VIEWS</div><strong style="font-size:30px;color:#9df2ad">${visits.length}</strong></div><div style="flex:1;background:#17251a;padding:18px;border-radius:8px"><div style="color:#9eafa2;font-size:12px">UNIQUE BROWSERS*</div><strong style="font-size:30px;color:#9df2ad">${uniqueVisitors}</strong></div></div><h2 style="font-size:16px">Popular pages</h2><ul style="padding-left:0;list-style:none"> ${list(topRows(countBy("path")))} </ul><h2 style="font-size:16px">Traffic sources</h2><ul style="padding-left:0;list-style:none"> ${list(topRows(countBy("referrer")))} </ul><h2 style="font-size:16px">Visitor countries</h2><ul style="padding-left:0;list-style:none"> ${list(countries)} </ul><h2 style="font-size:16px">Visits by hour (IST)</h2><p style="color:#aab7ad;font-size:12px;line-height:1.8">${escapeHtml(hourlySummary)}</p><p style="color:#849589;font-size:11px;margin-top:28px">*Unique browsers are estimated using a random first-party browser ID. No IP addresses or fingerprinting are stored. Repeat visits from cleared or different browsers may count separately.</p></main></body></html>`;
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [DIGEST_TO_EMAIL],
        subject: `Portfolio visitor digest — ${dateLabel}`,
        html
      })
    });
    if (!emailResponse.ok) throw new Error(`Email delivery failed: ${await emailResponse.text()}`);
    return res.status(200).json({ ok: true, date: dateLabel, pageViews: visits.length, uniqueVisitors });
  } catch (error) {
    console.error("Daily digest failed:", error.message);
    return res.status(500).send("Daily digest failed");
  }
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}
