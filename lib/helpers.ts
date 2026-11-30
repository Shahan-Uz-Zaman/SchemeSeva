import { SCHEMES, STATES } from "./data";
import type { Entities, EducationLevel, Scheme } from "./types";

export const MAX_INPUT_LENGTH = 1000;
const VALID_SCHEME_IDS = new Set(SCHEMES.map((s) => s.id));

/** Detect if text contains Devanagari (Hindi) script */
export function isHindiText(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/** Strip control characters and enforce maximum length */
export function sanitizeText(input: string, maxLen = MAX_INPUT_LENGTH): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/** Validate external URLs strictly to https:// */
export function safeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return "#";
}

/** Validate and filter saved scheme IDs read from localStorage */
export function parseSavedIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (id): id is string =>
            typeof id === "string" && VALID_SCHEME_IDS.has(id)
        )
      )
    );
  } catch {
    return [];
  }
}

/** Convert Devanagari (०-९) and Assamese/Bengali (০-৯) digits to ASCII 0-9 */
function normalizeDigits(text: string): string {
  return text
    .replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966))
    .replace(/[\u09E6-\u09EF]/g, (c) => String(c.charCodeAt(0) - 0x09e6));
}

/** Multilingual state map (Hindi & Assamese -> English) */
const MULTILINGUAL_STATES: [RegExp, string][] = [
  [/असम|आसाम|অসম|asom/i, "Assam"],
  [/महाराष्ट्र|মহাৰাষ্ট্ৰ/i, "Maharashtra"],
  [/दिल्ली|দিল্লী/i, "Delhi"],
  [/उत्तर प्रदेश|উত্তৰ প্ৰদেশ/i, "Uttar Pradesh"],
  [/बिहार|বিহাৰ/i, "Bihar"],
  [/राजस्थान|ৰাজস্থান/i, "Rajasthan"],
  [/गुजरात|গুজৰাট/i, "Gujarat"],
  [/तमिलनाडु|तमिल नाडु|তামিলনাডু/i, "Tamil Nadu"],
  [/केरल|কেৰালা/i, "Kerala"],
  [/कर्नाटक|কৰ্ণাটক/i, "Karnataka"],
  [/पश्चिम बंगाल|পশ্চিম বংগ|পশ্চিমবঙ্গ/i, "West Bengal"],
  [/मध्य प्रदेश|মধ্য প্ৰদেশ/i, "Madhya Pradesh"],
  [/पंजाब|পঞ্জাব/i, "Punjab"],
  [/हरियाणा|হাৰিয়ানা/i, "Haryana"],
  [/ओडिशा|उड़ीसा|ওড়িশা/i, "Odisha"],
  [/तेलंगाना|তেলেংগানা/i, "Telangana"],
  [/आंध्र प्रदेश|অন্ধ্ৰ প্ৰদেশ/i, "Andhra Pradesh"],
  [/झारखंड|झारखण्ड|ঝাৰখণ্ড/i, "Jharkhand"],
  [/छत्तीसगढ़|ছত্তিশগড়/i, "Chhattisgarh"],
  [/उत्तराखंड|উত্তৰাখণ্ড/i, "Uttarakhand"],
  [/हिमाचल प्रदेश|হিমাচল প্ৰদেশ/i, "Himachal Pradesh"],
  [/गोवा|গোৱা/i, "Goa"],
  [/त्रिपुरा|ত্ৰিপুৰা/i, "Tripura"],
  [/मणिपुर|মণিপুৰ/i, "Manipur"],
  [/मेघालय|মেঘালয়/i, "Meghalaya"],
  [/मिजोरम|মিজোৰাম/i, "Mizoram"],
  [/नागालैंड|নাগালেণ্ড/i, "Nagaland"],
  [/अरुणाचल प्रदेश|অৰুণাচল প্ৰদেশ/i, "Arunachal Pradesh"],
  [/सिक्किम|ছিকিম/i, "Sikkim"],
  [/जम्मू|জম্মু/i, "Jammu & Kashmir"],
];

/** Extract structured entities from English, Hindi, and Assamese text */
export function extractEntities(rawText: string): Entities {
  const safeText = normalizeDigits(sanitizeText(rawText));
  const lower = safeText.toLowerCase().replace(/,/g, "");
  let age: number | null = null;
  let income: number | null = null;
  let state: string | null = null;
  let education: EducationLevel = "any";

  // ── Age (English, Hindi, Assamese, bounded 0–120) ────────
  const agePatterns = [
    /(?:i am|i'm|aged?|age)\s+(?:of\s+)?(\d{1,3})\s*(?:year|yr)?/i,
    /(\d{1,3})\s*(?:years?\s*old|yrs?\s*old)/i,
    /(?:daughter|son|child|girl|boy)\s+is\s+(\d{1,3})/i,
    // Hindi: मेरी उम्र 32 साल, 32 वर्ष, 32 साल का, बेटी 7 साल की
    /(?:उम्र|आयु|umar|age)\s*(?:लगभग)?\s*(\d{1,3})/i,
    /(\d{1,3})\s*(?:साल|वर्ष|saal|baras)/i,
    // Assamese: মোৰ বয়স ৩২ বছৰ, ৩২ বছৰীয়া
    /(?:বয়স|boyox|boyos)\s*(\d{1,3})/i,
    /(\d{1,3})\s*(?:বছৰ|বছৰীয়া|bosor)/i,
  ];
  for (const p of agePatterns) {
    const m = lower.match(p);
    if (m) {
      const parsedAge = parseInt(m[1], 10);
      if (Number.isFinite(parsedAge) && parsedAge >= 0 && parsedAge <= 120) {
        age = parsedAge;
        break;
      }
    }
  }

  // ── Income (English, Hindi, Assamese, bounded) ───────────
  const incomeLakh = lower.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|लाख|লাখ)/i);
  const incomeK = lower.match(/(\d+(?:\.\d+)?)\s*(?:thousand|k\b|हजार|हज़ार|হাজাৰ|hajar)/i);
  const incomeRaw = lower.match(
    /(?:income|earn|salary|annual|per year|आय|कमाई|रुपये|আয়|উপাৰ্জন|টকা)\s*(?:is|of|about|around|है|हैं|আছে)?\s*₹?\s*(\d{4,7})/i
  );
  const incomeRawAfter = lower.match(/(\d{4,7})\s*(?:रुपये|रुपए|rupees|rs|টকা|taka)/i);

  let candidateIncome: number | null = null;
  if (incomeLakh) candidateIncome = Math.round(parseFloat(incomeLakh[1]) * 100_000);
  else if (incomeK) candidateIncome = Math.round(parseFloat(incomeK[1]) * 1_000);
  else if (incomeRaw) candidateIncome = parseInt(incomeRaw[1], 10);
  else if (incomeRawAfter) candidateIncome = parseInt(incomeRawAfter[1], 10);

  if (
    candidateIncome !== null &&
    Number.isFinite(candidateIncome) &&
    candidateIncome >= 0 &&
    candidateIncome <= 1_000_000_000
  ) {
    income = candidateIncome;
  }

  // ── State (English + Hindi + Assamese) ───────────────────
  for (const s of STATES) {
    if (lower.includes(s.toLowerCase())) {
      state = s;
      break;
    }
  }
  if (!state) {
    for (const [pattern, stateName] of MULTILINGUAL_STATES) {
      if (pattern.test(safeText)) {
        state = stateName;
        break;
      }
    }
  }

  // ── Education & Occupation (English, Hindi, Assamese) ────
  if (/graduate|graduation|b\.tech|b\.sc|b\.a\b|bca|bcom|degree|स्नातक|ग्रेजुएट|স্নাতক|গ্ৰেজুৱেট|ডিগ্ৰী/i.test(lower))
    education = "graduate";
  else if (/12th|class 12|hsc|intermediate|plus two|12वीं|बारहवीं|১২শ|উচ্চতৰ মাধ্যমিক/i.test(lower))
    education = "12th";
  else if (/10th|class 10|ssc|matriculation|matric|10वीं|दसवीं|১০ম|মেট্ৰিক/i.test(lower))
    education = "10th";
  else if (/class 9|class 11|student|studying|school|छात्र|छात्रा|विद्यार्थी|स्कूल|पढ़ाई|ছাত্ৰ|ছাত্ৰী|শিক্ষাৰ্থী|বিদ্যালয়/i.test(lower))
    education = "student";
  else if (/farmer|farming|agriculture|kisan|agricultural|किसान|खेती|कृषि|কৃষক|খেতিয়ক|খেতি|khetiyok/i.test(lower))
    education = "farmer";

  return { age, income, state, education };
}

/** Multilingual domain keyword boosts */
const CATEGORY_KEYWORDS: Record<string, RegExp> = {
  Agriculture: /farmer|farming|agriculture|kisan|crop|land|किसान|खेती|कृषि|जमीन|কৃষক|খেতিয়ক|খেতি|মাটি/i,
  Health: /health|hospital|medical|insurance|doctor|treatment|स्वास्थ्य|अस्पताल|बीमा|इलाज|স্বাস্থ্য|চিকিৎসা|বীমা|হস্পিতাল/i,
  Business: /business|loan|startup|shop|enterprise|vyapar|व्यापार|व्यवसाय|लोन|ऋण|दुकान|स्टार्टअप|ব্যৱসায়|ঋণ|দোকান|উদ্যোগ|স্টাৰ্টআপ/i,
  Education: /student|scholarship|school|college|study|education|छात्र|छात्रवृत्ति|पढ़ाई|शिक्षा|ছাত্ৰ|বৃত্তি|ছাত্ৰবৃত্তি|শিক্ষা|পঢ়া/i,
  Banking: /bank|account|saving|jan dhan|बैंक|खाता|ব্যাংক|একাউণ্ট|খাতা/i,
  "Women & Child": /girl|daughter|woman|sukanya|beti|बेटी|लड़की|महिला|সুকন্যা|ছোৱালী|কন্যা|মহিলা/i,
  Housing: /house|home|housing|awas|ghar|घर|मकान|आवास|ঘৰ|আবাস|গৃহ/i,
};

/** Score & filter schemes against extracted entities + multilingual keywords */
export function matchSchemes(entities: Entities, rawText = ""): Scheme[] {
  const { age, income, education } = entities;
  const text = normalizeDigits(rawText);

  return SCHEMES.map((s) => {
    let score = 0;

    if (age !== null) {
      if (age >= s.eligibility.minAge && age <= s.eligibility.maxAge) score += 3;
      else score -= 3;
    }

    if (income !== null) {
      if (income <= s.eligibility.maxIncome) score += 3;
      else score -= 1;
    }

    // Education / occupation alignment
    if (education === "farmer" && s.category === "Agriculture") score += 4;
    if (education === "student" && s.category === "Education") score += 4;
    if (education === "graduate" && s.id === "startup-seed") score += 2;

    // Domain keyword boost (works across English, Hindi, Assamese)
    const catPattern = CATEGORY_KEYWORDS[s.category];
    if (catPattern && catPattern.test(text)) {
      score += 4;
    }

    // Fallback: if user provided text (e.g. only state or general query) with no age/income/keyword hit
    if (age === null && income === null && score === 0 && text.trim().length > 0) {
      score = 1;
    }

    if (score > 0) score += 1;
    return { ...s, score };
  })
    .filter((s) => (s.score ?? 0) > 0)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
}

/** Format a raw income number to a human-readable string */
export function formatIncome(val: number): string {
  if (val >= 100_000) return `₹${(val / 100_000).toFixed(1)}L/yr`;
  if (val >= 1_000)   return `₹${(val / 1_000).toFixed(0)}K/yr`;
  return `₹${val}/yr`;
}

/** Generate a random application reference code */
export function generateRef(id: string): string {
  return `SS-${id.slice(0, 3).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;
}
