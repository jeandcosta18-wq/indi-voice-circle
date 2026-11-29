import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang, TKey } from "@/lib/i18n";
import { RECOGNITION_LOCALES, getRecognitionCtor, stopSpeaking, type RecLike } from "@/lib/speech";

/** Speech recognition with honest fallbacks: `error` holds a translation key to show the user. */
export function useVoiceInput(lang: Lang, onFinal: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<TKey | null>(null);
  const [supported, setSupported] = useState(true);
  const recRef = useRef<RecLike | null>(null);
  const cb = useRef(onFinal);
  cb.current = onFinal;

  useEffect(() => {
    setSupported(getRecognitionCtor() !== null);
    return () => recRef.current?.abort();
  }, []);

  const stop = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError("voiceUnsupported");
      return;
    }
    stopSpeaking();
    recRef.current?.abort();
    const rec = new Ctor();
    rec.lang = RECOGNITION_LOCALES[lang];
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let fin = "";
      let mid = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (!r) continue;
        if (r.isFinal) fin += r[0].transcript;
        else mid += r[0].transcript;
      }
      setInterim(fin || mid);
      if (fin.trim()) cb.current(fin.trim());
    };
    rec.onerror = (e) => {
      const map: Record<string, TKey> = {
        "not-allowed": "micDenied",
        "service-not-allowed": "micDenied",
        "language-not-supported": "langUnsupportedRec",
        "no-speech": "noSpeech",
      };
      if (e.error !== "aborted") setError(map[e.error] ?? "voiceError");
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    try {
      setError(null);
      setInterim("");
      rec.start();
      setListening(true);
    } catch {
      setError("voiceError");
      setListening(false);
    }
  }, [lang]);

  const toggle = useCallback(() => (listening ? stop() : start()), [listening, start, stop]);

  return { listening, interim, error, supported, start, stop, toggle };
}
