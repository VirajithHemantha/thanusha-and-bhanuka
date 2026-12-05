/**
 * English / Sinhala text for the invitation.
 * Every visible string on the invitation page lives here.
 */
import { PrefixKey, cleanGuestName } from "./wedding";

export type Lang = "en" | "si";

const STORAGE_KEY = "invite-lang";

/** ?lang=si in the URL wins, then the guest's last choice, then English. */
export function getInitialLang(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl === "si" || fromUrl === "en") return fromUrl;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "si" || saved === "en") return saved;
  } catch {
    /* storage unavailable (private mode) – fall through */
  }
  return "en";
}

export function saveLang(lang: Lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  document.documentElement.lang = lang;
}

/**
 * Sinhala guest name. The guest's name is typed in English letters in /admin,
 * so the honorific follows the name, as is natural in Sinhala:
 *   Mr. → "Sanjaya මහතා", Family → "Sanjaya ඇතුළු පවුලේ සැම"
 */
export function buildDisplayNameSi(prefix: PrefixKey, rawName: string): string {
  const name = cleanGuestName(rawName);
  if (!name) return "";
  switch (prefix) {
    case "mr":
      return `${name} මහතා`;
    case "mrs":
      return `${name} මහත්මිය`;
    case "miss":
      return `${name} මෙනවිය`;
    case "mrmrs":
      return `${name} මහතා සහ මහත්මිය`;
    case "family":
      return `${name} ඇතුළු පවුලේ සැම`;
    case "dear":
    default:
      return name;
  }
}

const en = {
  brideName: "Thanusha",
  groomName: "Bhanuka",
  monogram: "T & B",

  openInvitation: "Open Invitation",
  tapToReveal: "Tap to Reveal",
  close: "Close",
  pleaseJoinUs: "Please join us",
  begin: "Begin",

  weddingCelebration: "Wedding Celebration",
  inviteGuestBefore: "We cordially invite",
  inviteGuestAfter: "to celebrate our special day with us.",
  inviteGeneralLine1: "You are cordially invited to",
  inviteGeneralLine2: "celebrate the union of",
  coupleImageAlt: "Bride and groom wedding illustration",

  parentsFirst: false,
  daughterOf: "Beloved daughter of",
  sonOf: "Beloved son of",
  brideParents: ["Mr. Ananda", "& Mrs. Ananda"],
  groomParents: ["Mr. Perera", "& Mrs. Perera"],

  theDate: "The Date",
  dateDisplay: "2027.03.04",
  dayDisplay: "THURSDAY",
  weddingReception: "Wedding Reception",
  receptionTime: "10:00 AM – 04:00 PM",
  auspiciousCeremony: "Auspicious Ceremony",
  poruwaCeremony: "PORUWA CEREMONY",
  poruwaTime: "10:40 AM",
  poruwaLocation: "Grand Ballroom",

  waitForThe: "Wait for the",
  magic: "magic",
  countingDown: "Counting Down",
  days: "Days",
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",

  theVenue: "The Venue",
  venueName: "The Pharo",
  venueAddress: ["Kandy Road,", "Nittambuwa, Sri Lanka."],
  venueBlurb:
    "We look forward to welcoming you to this beautiful venue to celebrate our special day together.",
  getDirections: "Get Directions",
  viewOnMap: "View on Map",
  hotelImageAlt: "The Pharo, Nittambuwa",
  mapTitle: "Map to The Pharo, Nittambuwa",

  willYouJoinUs: "Will You Join Us?",
  rsvpTitle: "RSVP",
  rsvpIntro: "We would be absolutely thrilled to celebrate with you. Kindly let us know if you will be able to join us.",
  fullName: "Full Name",
  yourNamePlaceholder: "Your Name",
  willYouAttend: "Will you attend?",
  joyfullyAccept: "Joyfully Accept",
  regretfullyDecline: "Regretfully Decline",
  numberOfGuests: "Number of Guests",
  guestOption: (n: number) => (n === 1 ? "1 Guest (Just Me)" : `${n} Guests`),
  phoneOptional: "Phone Number (optional)",
  sendRsvp: "Send RSVP",
  sending: "Sending...",
  thankYouBtn: "Thank You!",
  rsvpSuccess: "Your RSVP has been received. Thank you!",
  rsvpError: "Sorry, we couldn't send your RSVP. Please try again.",

  leaveABlessing: "Leave a Blessing",
  sendYourWishes: "Send Your Wishes",
  wishesIntro: (couple: string) => `Share a few words of love for ${couple}. Your message goes straight to the couple.`,
  yourName: "Your Name",
  yourWish: "Your Wish",
  wishPlaceholder: "Your wishes for the couple...",
  sendWishes: "Send Wishes",
  wishSuccess: "Your wishes have been sent to the couple. Thank you!",
  wishError: "Sorry, we couldn't send your wishes. Please try again.",

  foreverWatermark: "Forever",
  thankYouWatermark: "Thank You",
  withLove: "With Love",
  rights: "All rights reserved.",
  designBy: "Design by",

  switchTo: "සිංහල",
  switchToShort: "සිං",
  switchAria: "සිංහලෙන් බලන්න (View in Sinhala)",
};

type Dict = typeof en;

const si: Dict = {
  brideName: "තනුෂා",
  groomName: "භානුක",
  monogram: "T & B",

  openInvitation: "ආරාධනාව විවෘත කරන්න",
  tapToReveal: "බැලීමට ස්පර්ශ කරන්න",
  close: "වසන්න",
  pleaseJoinUs: "අප හා එක්වන්න",
  begin: "අරඹන්න",

  weddingCelebration: "විවාහ මංගල්‍යය",
  inviteGuestBefore: "ආදරණීය",
  inviteGuestAfter: "අපගේ විශේෂ දිනය අප සමඟ සමරන්නට ඔබට සාදරයෙන් ආරාධනා කරමු.",
  inviteGeneralLine1: "අපගේ විවාහ මංගල්‍යය සමරන්නට",
  inviteGeneralLine2: "ඔබට සාදරයෙන් ආරාධනා කරමු",
  coupleImageAlt: "මනාලිය සහ මනාලයා",

  parentsFirst: true,
  daughterOf: "ආදරණීය දියණිය",
  sonOf: "ආදරණීය පුත්‍රයා",
  brideParents: ["ආනන්ද මහතා", "සහ මහත්මියගේ"],
  groomParents: ["පෙරේරා මහතා", "සහ මහත්මියගේ"],

  theDate: "දිනය",
  dateDisplay: "2027.03.04",
  dayDisplay: "බ්‍රහස්පතින්දා",
  weddingReception: "මංගල උත්සවය",
  receptionTime: "පෙ.ව. 10.00 – ප.ව. 4.00",
  auspiciousCeremony: "සුභ මොහොත",
  poruwaCeremony: "පෝරුව චාරිත්‍රය",
  poruwaTime: "පෙ.ව. 10.40",
  poruwaLocation: "ග්‍රෑන්ඩ් බෝල්රූම් ශාලාව",

  waitForThe: "මංගල මොහොත",
  magic: "එළඹේ",
  countingDown: "ඉතිරි කාලය",
  days: "දින",
  hours: "පැය",
  minutes: "මිනිත්තු",
  seconds: "තත්පර",

  theVenue: "උත්සව ශාලාව",
  venueName: "The Pharo",
  venueAddress: ["මහනුවර පාර,", "නිට්ටඹුව, ශ්‍රී ලංකාව."],
  venueBlurb: "අපගේ මෙම විශේෂ දිනය එක්ව සමරන්නට මෙම සුන්දර ස්ථානයට ඔබව සාදරයෙන් පිළිගැනීමට අපි බලාපොරොත්තු වෙමු.",
  getDirections: "මඟ පෙන්වීම",
  viewOnMap: "සිතියමේ බලන්න",
  hotelImageAlt: "The Pharo, නිට්ටඹුව",
  mapTitle: "The Pharo, නිට්ටඹුව වෙත සිතියම",

  willYouJoinUs: "ඔබ අප හා එක්වනවාද?",
  rsvpTitle: "පැමිණීම තහවුරු කරන්න",
  rsvpIntro: "ඔබ සමඟ මෙම දිනය සැමරීමට අපි ඉතා කැමැත්තෙමු. ඔබට පැමිණිය හැකිදැයි කරුණාකර අපට දන්වන්න.",
  fullName: "සම්පූර්ණ නම",
  yourNamePlaceholder: "ඔබගේ නම",
  willYouAttend: "ඔබ පැමිණෙනවාද?",
  joyfullyAccept: "සතුටින් පැමිණෙමි",
  regretfullyDecline: "කණගාටුයි, පැමිණිය නොහැක",
  numberOfGuests: "අමුත්තන් ගණන",
  guestOption: (n: number) => (n === 1 ? "1 දෙනෙක් (මා පමණක්)" : `${n} දෙනෙක්`),
  phoneOptional: "දුරකථන අංකය (අත්‍යවශ්‍ය නොවේ)",
  sendRsvp: "යවන්න",
  sending: "යවමින්...",
  thankYouBtn: "ස්තූතියි!",
  rsvpSuccess: "ඔබගේ පිළිතුර ලැබුණා. ස්තූතියි!",
  rsvpError: "කණගාටුයි, යැවීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.",

  leaveABlessing: "ආශිර්වාදයක් තබන්න",
  sendYourWishes: "ඔබගේ සුබපැතුම්",
  wishesIntro: (couple: string) => `${couple} වෙත ආදරණීය වදන් කිහිපයක් ලියන්න. ඔබගේ පණිවිඩය සෘජුවම යුවළට ලැබේ.`,
  yourName: "ඔබගේ නම",
  yourWish: "ඔබගේ සුබපැතුම",
  wishPlaceholder: "යුවළට ඔබගේ සුබපැතුම්...",
  sendWishes: "සුබපැතුම් යවන්න",
  wishSuccess: "ඔබගේ සුබපැතුම් යුවළ වෙත යැවුණා. ස්තූතියි!",
  wishError: "කණගාටුයි, යැවීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.",

  foreverWatermark: "සදහටම",
  thankYouWatermark: "ස්තූතියි",
  withLove: "ආදරයෙන්",
  rights: "සියලු හිමිකම් ඇවිරිණි.",
  designBy: "නිර්මාණය",

  switchTo: "English",
  switchToShort: "EN",
  switchAria: "View in English (ඉංග්‍රීසියෙන් බලන්න)",
};

export const TEXT: Record<Lang, Dict> = { en, si };
