import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, Phone, Send, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BigButton, Card, TextInput } from "@/components/indi/Field";
import { MicButton } from "@/components/indi/MicButton";
import { PageTitle } from "@/components/indi/PageTitle";
import { Notice } from "@/components/indi/VoiceNotice";
import { useAssistant } from "@/hooks/use-assistant";
import { useVoiceInput } from "@/hooks/use-voice";
import { useCurrent, useT } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/talk")({
  head: () => ({
    meta: [
      { title: "Talk to Indi You — INDI YOU" },
      { name: "description", content: "Speak or type to your INDI YOU assistant." },
      { property: "og:title", content: "Talk to Indi You" },
      { property: "og:description", content: "Speak or type to your INDI YOU assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Talk,
});

const SUGGESTIONS = ["sugg1", "sugg2", "sugg3", "sugg4", "sugg5"] as const;

function Talk() {
  const t = useT();
  const { lang } = useCurrent();
  const a = useAssistant({ autoNavigate: false });
  const v = useVoiceInput(lang, a.ask);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [a.history.length]);

  return (
    <>
      <PageTitle icon={MessageCircle} title={t("talk")} />
      <Card className="flex flex-col items-center gap-3 text-center">
        <MicButton listening={v.listening} onClick={v.toggle} label={v.listening ? t("listening") : t("tapToSpeak")} />
        <p className="text-xl font-bold">{v.listening ? t("listening") : t("tapToSpeak")}</p>
        {v.listening && v.interim && <p className="text-lg italic">“{v.interim}”</p>}
        {!v.supported && <Notice tone="warn">{t("voiceUnsupported")}</Notice>}
        {v.supported && lang === "kok" && <Notice>{t("kokRecNote")}</Notice>}
        {v.error && v.supported && <Notice tone="warn">{t(v.error)}</Notice>}
        <form
          className="flex w-full gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            a.ask(text);
            setText("");
          }}
        >
          <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder={t("typeHere")} aria-label={t("typeHere")} />
          <BigButton type="submit" aria-label={t("send")}>
            <Send />
          </BigButton>
        </form>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-xl font-bold">{t("trysaying")}</h2>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((k) => (
            <button key={k} onClick={() => a.ask(t(k))} className="min-h-12 rounded-full border-2 border-primary/40 bg-secondary px-4 text-base font-semibold text-secondary-foreground">
              “{t(k)}”
            </button>
          ))}
        </div>
      </Card>

      {a.history.length > 0 && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold">{t("conversation")}</h2>
            <BigButton variant="outline" className="min-h-12 text-base" onClick={a.repeat}>
              <Volume2 /> {t("repeat")}
            </BigButton>
          </div>
          {a.voiceNote && <Notice>{t(a.voiceNote === "fallback" ? "kokVoiceNote" : "noVoiceNote")}</Notice>}
          <ul className="space-y-3" aria-live="polite">
            {a.history.map((m) => (
              <li key={m.id} className={cn("max-w-[90%] rounded-2xl p-3 text-lg", m.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted")}>
                <p className="text-sm font-bold opacity-80">{m.role === "user" ? t("you") : "Indi You"}</p>
                <p>{m.text}</p>
                {m.result?.call && (
                  <a href={`tel:${m.result.call.phone}`} className="mt-2 inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-4 font-bold text-accent-foreground">
                    <Phone className="size-5" /> {t("call")} {m.result.call.name}
                  </a>
                )}
                {m.result?.navigate && (
                  <Link to={m.result.navigate} className="mt-2 inline-flex min-h-12 items-center rounded-xl bg-primary px-4 font-bold text-primary-foreground">
                    {t("open")} →
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div ref={endRef} />
        </Card>
      )}
    </>
  );
}
