import { Link } from "@tanstack/react-router";
import { Phone, Volume2 } from "lucide-react";
import { useAssistant } from "@/hooks/use-assistant";
import { useVoiceInput } from "@/hooks/use-voice";
import { useCurrent, useT } from "@/lib/store";
import { MicButton } from "./MicButton";
import { Notice } from "./VoiceNotice";

/** Module 1: one-tap voice command that answers aloud and opens the right screen. */
export function VoicePanel() {
  const t = useT();
  const { lang } = useCurrent();
  const a = useAssistant({ autoNavigate: true });
  const v = useVoiceInput(lang, a.ask);
  const last = a.history.at(-1);
  const lastUser = a.history.at(-2);

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <MicButton listening={v.listening} onClick={v.toggle} label={v.listening ? t("listening") : t("tapToSpeak")} />
      <p className="text-xl font-bold">{v.listening ? t("listening") : t("tapToSpeak")}</p>
      {v.listening && v.interim && <p className="text-lg italic">“{v.interim}”</p>}
      {!v.supported && <Notice tone="warn">{t("voiceUnsupported")}</Notice>}
      {v.supported && lang === "kok" && <Notice>{t("kokRecNote")}</Notice>}
      {v.error && v.supported && <Notice tone="warn">{t(v.error)}</Notice>}
      {lastUser && last && (
        <div className="w-full space-y-2 rounded-2xl bg-secondary p-4 text-left">
          <p className="text-base text-muted-foreground">
            {t("youSaid")}: <span className="font-semibold text-foreground">“{lastUser.text}”</span>
          </p>
          <p className="text-xl font-semibold">{last.text}</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={a.repeat} className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-primary bg-card px-4 text-base font-bold text-primary">
              <Volume2 className="size-5" /> {t("repeat")}
            </button>
            {last.result?.call && (
              <a href={`tel:${last.result.call.phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-4 text-base font-bold text-accent-foreground">
                <Phone className="size-5" /> {t("call")} {last.result.call.name}
              </a>
            )}
          </div>
        </div>
      )}
      {a.voiceNote && <Notice>{t(a.voiceNote === "fallback" ? "kokVoiceNote" : "noVoiceNote")}</Notice>}
      <Link to="/talk" className="text-lg font-bold text-primary underline underline-offset-4">
        {t("typeHere")}
      </Link>
    </div>
  );
}
