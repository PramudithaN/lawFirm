/**
 * Firm-level settings in one place.
 * Values marked TODO are placeholders until the client confirms them.
 */
export const site = {
  name: "Faiz Law",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@faizlaw.lk",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  coordinates: "6.9271° N · 79.8612° E",
};

/**
 * Cal.com booking. Set NEXT_PUBLIC_CAL_LINK to "<username>/<event-slug>".
 * NEXT_PUBLIC_CAL_URL (full URL) is still accepted for backwards compatibility.
 */
function resolveCalLink(): string | null {
  const link = process.env.NEXT_PUBLIC_CAL_LINK?.trim();
  if (link) return link.replace(/^\/+|\/+$/g, "");
  const url = process.env.NEXT_PUBLIC_CAL_URL?.trim();
  if (!url || url.includes("your-handle")) return null;
  try {
    return new URL(url).pathname.replace(/^\/+|\/+$/g, "") || null;
  } catch {
    return null;
  }
}

export const cal = {
  link: resolveCalLink(),
  origin: process.env.NEXT_PUBLIC_CAL_ORIGIN || "https://app.cal.com",
};
