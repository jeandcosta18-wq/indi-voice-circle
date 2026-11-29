// Browser speech helpers. Only call from event handlers or effects (browser-only APIs).
import type { Lang } from "./i18n";

export const LOCALES: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kok: "kok-IN" };

/** Browsers do not offer Konkani recognition, so Konkani listens in Hindi (shown to the user). */
export const RECOGNITION_LOCALES: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kok: "hi-IN" };

export interface RecResultEvent {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}
export interface RecLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: RecResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecCtor = new () => RecLike;

export function getRecognitionCtor(): RecCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function synthesisAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice(lang: Lang): { voice: SpeechSynthesisVoice | null; fallback: boolean } {
  const voices = window.speechSynthesis.getVoices();
  const find = (prefix: string) => voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ?? null;
  if (lang === "en") return { voice: find("en-in") ?? find("en"), fallback: false };
  if (lang === "hi") return { voice: find("hi"), fallback: false };
  const k = find("kok");
  if (k) return { voice: k, fallback: false };
  return { voice: find("mr") ?? find("hi"), fallback: true };
}

/** Speaks text. Returns "none" when speech is unavailable, "fallback" when another voice is used. */
export function speak(text: string, lang: Lang): "ok" | "fallback" | "none" {
  if (!synthesisAvailable()) return "none";
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const { voice, fallback } = pickVoice(lang);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = lang === "kok" ? "hi-IN" : LOCALES[lang];
    }
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
    return fallback ? "fallback" : "ok";
  } catch {
    return "none";
  }
}

export function stopSpeaking() {
  if (synthesisAvailable()) window.speechSynthesis.cancel();
}

export function formatTime(d: Date, lang: Lang): string {
  return d.toLocaleTimeString(lang === "kok" ? "hi-IN" : LOCALES[lang], { hour: "numeric", minute: "2-digit" });
}
export function formatDate(d: Date, lang: Lang): string {
  return d.toLocaleDateString(lang === "kok" ? "hi-IN" : LOCALES[lang], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
export function formatHHMM(hhmm: string, lang: Lang): string {
  const [h, m] = hhmm.split(":");
  const d = new Date();
  d.setHours(Number(h ?? 0), Number(m ?? 0), 0, 0);
  return formatTime(d, lang);
}
