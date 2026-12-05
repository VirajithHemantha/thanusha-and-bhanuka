/**
 * Single source of truth for the wedding details and guest-name logic.
 * Both the invitation (App.tsx) and the admin link generator (Admin.tsx) read from here.
 */

export const WEDDING = {
  brideName: "Thanusha",
  groomName: "Bhanuka",
  brideParents: { line1: "Mr. Ananda", line2: "& Mrs. Ananda" },
  groomParents: { line1: "Mr. Perera", line2: "& Mrs. Perera" },

  dateDisplay: "2027.03.04",
  dayDisplay: "THURSDAY",
  longDate: "March 4, 2027",

  receptionTime: "10:00 AM – 04:00 PM",
  poruwaTime: "10:40 AM",
  poruwaLocation: "Grand Ballroom",

  /** Countdown target: Poruwa ceremony, Sri Lanka time (UTC+05:30). */
  countdownTarget: "2027-03-04T10:40:00+05:30",

  venueName: "The Pharo",
  venueAddressLines: ["Kandy Road,", "Nittambuwa, Sri Lanka."],
  venueMapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Pharo+Kandy+Road+Nittambuwa",
  venueMapEmbedUrl: "https://maps.google.com/maps?q=The+Pharo+Kandy+Road+Nittambuwa&z=15&output=embed",
};

/**
 * Google Apps Script Web App URL (Deploy → New deployment → Web app → copy the /exec URL).
 * Leave empty until the script is deployed; the forms will show a notice instead of submitting.
 */
export const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzp0s4qXS1dP0lTM9fIQoXwulZrXsWszQY2qpCjsVr37dgNV2Q7nQvKq6clzFUUIMZwtQ/exec";

/* ------------------------------------------------------------------ */
/* Guest prefixes                                                      */
/* ------------------------------------------------------------------ */

export type PrefixKey = "mr" | "mrs" | "miss" | "mrmrs" | "family" | "dear";

export const PREFIXES: { key: PrefixKey; label: string }[] = [
  { key: "mr", label: "Mr." },
  { key: "mrs", label: "Mrs." },
  { key: "miss", label: "Miss" },
  { key: "mrmrs", label: "Mr. & Mrs." },
  { key: "family", label: "Family" },
  { key: "dear", label: "Dear" },
];

/** Trims, collapses whitespace, and drops a leading "Dear" the user may have typed into the name. */
export function cleanGuestName(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^dear\s+/i, "")
    .trim();
}

/**
 * Combines prefix + name into the display name.
 * Never includes the word "Dear" – the greeting adds that separately.
 */
export function buildDisplayName(prefix: PrefixKey, rawName: string): string {
  const name = cleanGuestName(rawName);
  if (!name) return "";
  switch (prefix) {
    case "mr":
      return `Mr. ${name}`;
    case "mrs":
      return `Mrs. ${name}`;
    case "miss":
      return `Miss ${name}`;
    case "mrmrs":
      return `Mr. & Mrs. ${name}`;
    case "family":
      return `${name} and Family`;
    case "dear":
    default:
      return name;
  }
}

/** "Dear {displayName} ❤️" – "Dear" appears exactly once. */
export function buildGreeting(displayName: string): string {
  return `Dear ${displayName} ❤️`;
}

/**
 * Personalised link: {baseURL}/{guestName}
 * The prefix travels as a short ?p= key so the invitation can show "Mr. Sanjaya" etc.
 * "Dear" needs no prefix, so its link is exactly {baseURL}/{guestName}.
 */
export function buildInviteLink(baseUrl: string, prefix: PrefixKey, rawName: string): string {
  const name = cleanGuestName(rawName);
  const base = baseUrl.replace(/\/+$/, "");
  const path = `${base}/${encodeURIComponent(name)}`;
  return prefix === "dear" ? path : `${path}?p=${prefix}`;
}

export function buildInviteMessage(displayName: string, link: string): string {
  return `${buildGreeting(displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${WEDDING.groomName} & ${WEDDING.brideName}`;
}

/** Accepts the short key (mr) or a legacy label (Mr.) and returns a PrefixKey. */
function toPrefixKey(value: string | null): PrefixKey {
  if (!value) return "dear";
  const v = value.trim().toLowerCase();
  const byKey = PREFIXES.find((p) => p.key === v);
  if (byKey) return byKey.key;
  const byLabel = PREFIXES.find((p) => p.label.toLowerCase() === v);
  return byLabel ? byLabel.key : "dear";
}

/**
 * Reads the guest from the current URL.
 *   /Sanjaya?p=mr        → "Mr. Sanjaya"
 *   /Sanjaya             → "Sanjaya"
 *   /?p=Mr.&n=Sanjaya    → "Mr. Sanjaya" (older link format, still supported)
 */
export function getGuestFromLocation(loc: Location | URL = window.location): string {
  const { prefix, name } = getGuestPartsFromLocation(loc);
  return buildDisplayName(prefix, name);
}

/** Same as getGuestFromLocation, but returns the prefix and cleaned name separately. */
export function getGuestPartsFromLocation(loc: Location | URL = window.location): { prefix: PrefixKey; name: string } {
  const params = new URLSearchParams(loc.search);

  let rawName = params.get("n") || "";
  if (!rawName) {
    const segment = loc.pathname.replace(/^\/+|\/+$/g, "");
    if (segment && segment.toLowerCase() !== "admin") {
      try {
        rawName = decodeURIComponent(segment);
      } catch {
        rawName = segment;
      }
    }
  }

  return { prefix: toPrefixKey(params.get("p")), name: cleanGuestName(rawName) };
}
