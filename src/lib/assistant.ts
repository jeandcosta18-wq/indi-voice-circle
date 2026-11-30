// Offline command matcher: predefined intents and keywords in English, Hindi and Konkani.
import type { TKey } from "./i18n";
import type { FamilyMember, Relation } from "./store";

export type AppPath = "/talk" | "/medicines" | "/emergency" | "/activities" | "/family" | "/dashboard" | "/appointments" | "/budget";

export interface AssistantResult {
  intent: string;
  replyKey: TKey;
  navigate?: AppPath;
  call?: { name: string; phone: string };
  addMedicine?: { name: string; time: string };
}

const KW = {
  emergency: ["help", "emergency", "sos", "मदद", "बचाओ", "आपात", "मदत", "आपत्काल"],
  call: ["call", "phone", "ring", "फोन", "फ़ोन", "कॉल", "बात कराओ", "उलो"],
  medicine: ["medicine", "tablet", "pill", "dose", "दवा", "दवाई", "गोली", "वखद"],
  time: ["time", "clock", "समय", "बजे", "टाइम", "वाजले", "वेळ"],
  date: ["date", "what day", "तारीख", "कौन सा दिन", "तारीक", "कसलो दीस"],
  activities: ["appointment", "activit", "schedule", "plan", "task", "अपॉइंटमेंट", "काम", "कार्यक्रम", "कामां"],
  family: ["family", "परिवार", "कुटुंब"],
  greeting: ["hello", "hi", "namaste", "namaskar", "नमस्ते", "नमस्कार"],
} as const;

const REL_WORDS: Record<Relation, string[]> = {
  son: ["son", "beta", "बेटा", "बेटे", "पूत", "पुता"],
  daughter: ["daughter", "beti", "बेटी", "धूव", "धुवे"],
  husband: ["husband", "पति", "घोव"],
  wife: ["wife", "पत्नी", "बायल"],
  brother: ["brother", "भाई", "भावा", "भाव"],
  sister: ["sister", "बहन", "भयण"],
  relative: ["relative", "रिश्तेदार", "सोयरो"],
  other: [],
};

function normalize(s: string) {
  return s.toLowerCase().replace(/[?.!,।]/g, " ").replace(/\s+/g, " ").trim();
}

function has(text: string, tokens: string[], words: readonly string[]) {
  return words.some((w) => {
    if (/^[a-z]+$/.test(w) && w.length <= 4) return tokens.includes(w);
    return text.includes(w);
  });
}

function parseMedicine(text: string): { name: string; time: string } | undefined {
  const m = text.match(/(?:take|medicine|tablet)\s+([a-z][a-z0-9-]*)\s+at\s+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m|p\.m)?/);
  if (!m) return undefined;
  const name = m[1] ?? "";
  if (["my", "the", "a", "medicine", "tablet", "pill"].includes(name)) return undefined;
  let h = Number(m[2]);
  const min = Number(m[3] ?? "0");
  const ap = m[4] ?? "";
  if (ap.startsWith("p") && h < 12) h += 12;
  if (ap.startsWith("a") && h === 12) h = 0;
  if (h > 23 || min > 59) return undefined;
  const time = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  return { name: name.charAt(0).toUpperCase() + name.slice(1), time };
}

export function findFamilyMember(text: string, family: FamilyMember[]): FamilyMember | undefined {
  const norm = normalize(text);
  const tokens = norm.split(" ");
  const byName = family.find((f) => {
    const first = f.name.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
    return first.length > 1 && tokens.includes(first);
  });
  if (byName) return byName;
  for (const f of family) {
    if (has(norm, tokens, REL_WORDS[f.relation])) return f;
  }
  return undefined;
}

export function respond(input: string, family: FamilyMember[]): AssistantResult {
  const text = normalize(input);
  const tokens = text.split(" ");

  if (has(text, tokens, KW.emergency)) return { intent: "emergency", replyKey: "resp_help", navigate: "/emergency" };

  if (/doctor|clinic|डॉक्टर|दोतोर/.test(text) || /(?:book|save|add).*appointment/.test(text)) {
    return { intent: "appointment", replyKey: "resp_appointment", navigate: "/appointments" };
  }
  if (/budget|spen[dt]|expense|बजट|खर्च|बजेट/.test(text)) {
    return { intent: "budget", replyKey: "resp_budget", navigate: "/budget" };
  }

  if (has(text, tokens, KW.call)) {
    const f = findFamilyMember(text, family);
    if (f) return { intent: "call", replyKey: "resp_call", call: { name: f.name, phone: f.phone } };
    return { intent: "call", replyKey: "resp_callNotFound", navigate: "/family" };
  }

  if (has(text, tokens, KW.medicine) || /remind me to take/.test(text)) {
    const med = parseMedicine(text);
    if (med) return { intent: "addMedicine", replyKey: "resp_medAdded", addMedicine: med };
    return { intent: "medicine", replyKey: "resp_medicine", navigate: "/medicines" };
  }

  if (has(text, tokens, KW.time)) return { intent: "time", replyKey: "resp_time" };
  if (has(text, tokens, KW.date)) return { intent: "date", replyKey: "resp_date" };
  if (has(text, tokens, KW.activities)) return { intent: "activities", replyKey: "resp_activities" };
  if (has(text, tokens, KW.family)) return { intent: "family", replyKey: "resp_family", navigate: "/family" };
  if (has(text, tokens, KW.greeting)) return { intent: "greeting", replyKey: "resp_greeting" };
  return { intent: "unknown", replyKey: "resp_unknown" };
}
