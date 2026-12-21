// This file is a serverless function
// It runs whenever /api/royale is called
// It securely proxies Clash Royale API requests

// Only the endpoints the app actually uses. Without this list anyone could
// call /api/royale with any path and use our token for whatever they like.
const ALLOWED_PATHS = [
  /^players$/,
  /^clans$/,
  /^locations\/\d+\/rankings\/(clans|players)$/,
];

// Clash Royale tags only use these characters
const TAG_PATTERN = /^[0289PYLQGRJCUV]{3,15}$/;

// The API needs at least 3 characters for a clan name search
const MAX_NAME_LENGTH = 50;

// Let Vercel's CDN reuse an answer for a minute, so the same lookup
// repeated many times only spends the token once
const CACHE_HEADER = "public, s-maxage=60, stale-while-revalidate=300";

export default async function handler(req, res) {
  try {
    const { test, path, tag, battlelog, name, locationId } = req.query;

    // Health check
    if (test === "true") {
      return res.status(200).json({ status: "ok", message: "Server is running!" });
    }

    if (!path) {
      return res.status(400).json({ error: "Missing 'path' query param" });
    }

    // Build base URL
    const cleanPath = String(path).replace(/^\/+/, ""); // remove leading slashes
    if (!ALLOWED_PATHS.some((pattern) => pattern.test(cleanPath))) {
      return res.status(400).json({ error: "That path isn't supported" });
    }

    let url = `https://proxy.royaleapi.dev/v1/${cleanPath}`;

    // Add player or clan tag to the path (e.g. /players/%239Q2YJ0U or /clans/%23ABC123)
    if (tag) {
      const cleanTag = String(tag).replace(/^#/, "").toUpperCase();
      if (!TAG_PATTERN.test(cleanTag)) {
        // 404 so the pages show their normal "not found" message
        return res.status(404).json({ error: "No player or clan with that tag" });
      }
      url += `/%23${cleanTag}`;
    }

    // Add /battlelog if requested
    if (String(battlelog).toLowerCase() === "true") {
      url += "/battlelog";
    }

    // Build query parameters for name and locationId (for clan search)
    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 3 || cleanName.length > MAX_NAME_LENGTH) {
        return res.status(400).json({ error: "Clan names need 3 to 50 characters" });
      }
    }
    if (locationId !== undefined && !/^\d{1,9}$/.test(String(locationId))) {
      return res.status(400).json({ error: "Invalid location" });
    }

    const queryParams = [];
    if (name) queryParams.push(`name=${encodeURIComponent(name)}`);
    if (locationId) queryParams.push(`locationId=${encodeURIComponent(locationId)}`);

    // Append query string to the URL if needed
    if (queryParams.length > 0) {
      url += `?${queryParams.join("&")}`;
    }

    console.log("Proxying request to:", url);

    // Call RoyaleAPI through proxy with token from env
    const apiResponse = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.CR_API_TOKEN}`,
        Accept: "application/json",
      },
    });

    const text = await apiResponse.text();

    // No CORS headers on purpose: the app calls this from the same site,
    // and a wildcard would let any other website use our token too.

    // RoyaleAPI's own error messages stay in the logs
    if (!apiResponse.ok) {
      console.error("Upstream error:", apiResponse.status, text.slice(0, 500));
      if (apiResponse.status === 404) return res.status(404).json({ error: "No player or clan with that tag" });
      if (apiResponse.status === 429) return res.status(429).json({ error: "Too many requests, try again soon" });
      return res.status(502).json({ error: "Couldn't reach Clash Royale right now" });
    }

    res.setHeader("Cache-Control", CACHE_HEADER);
    try {
      return res.status(200).json(JSON.parse(text));
    } catch {
      console.error("Upstream sent something that isn't JSON");
      return res.status(502).json({ error: "Couldn't reach Clash Royale right now" });
    }
  } catch (err) {
    console.error("API error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
