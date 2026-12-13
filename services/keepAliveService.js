import axios from "axios";

/* =====================================================
   KEEP-ALIVE (Render free tier sleeps after 15 min idle)
   The server pings its own PUBLIC url, which goes through
   Render's proxy and counts as inbound traffic.
   ===================================================== */
const INTERVAL_MS = 5 * 60 * 1000; // well under Render's 15-minute idle limit

function getKeepAliveUrl() {
  // RENDER_EXTERNAL_URL is set automatically by Render; KEEP_ALIVE_URL overrides it.
  const baseUrl = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || "")
    .trim()
    .replace(/\/+$/, "");
  return baseUrl ? `${baseUrl}/alive` : "";
}

export async function pingSelf(url = getKeepAliveUrl()) {
  try {
    const res = await axios.get(url, {
      timeout: 30000,
      headers: { "Cache-Control": "no-store" },
    });
    return res.status;
  } catch (err) {
    console.warn("[KEEP-ALIVE] Ping failed:", err?.message || err);
    return null;
  }
}

export function startKeepAlive() {
  const url = getKeepAliveUrl();

  if (!url) {
    console.log("[KEEP-ALIVE] Disabled (RENDER_EXTERNAL_URL / KEEP_ALIVE_URL not set)");
    return;
  }

  console.log(`[KEEP-ALIVE] Pinging ${url} every ${INTERVAL_MS / 60000} min`);
  setInterval(() => pingSelf(url), INTERVAL_MS);
}
