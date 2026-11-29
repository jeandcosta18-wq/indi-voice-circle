import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { respond, type AssistantResult } from "@/lib/assistant";
import { activitiesForDay, todayStr } from "@/lib/schedule";
import { formatDate, formatHHMM, formatTime, speak } from "@/lib/speech";
import { addMedicine, useCurrent, useT } from "@/lib/store";

export interface ChatMsg {
  id: number;
  role: "user" | "bot";
  text: string;
  result?: AssistantResult;
}

let seq = 0;

export function useAssistant({ autoNavigate }: { autoNavigate: boolean }) {
  const { user, data, lang } = useCurrent();
  const t = useT();
  const navigate = useNavigate();
  const [history, setHistory] = useState<ChatMsg[]>([]);
  const [lastReply, setLastReply] = useState("");
  const [voiceNote, setVoiceNote] = useState<"fallback" | "none" | null>(null);

  const say = useCallback(
    (text: string) => {
      const r = speak(text, lang);
      setVoiceNote(r === "ok" ? null : r);
    },
    [lang],
  );

  const ask = useCallback(
    (input: string) => {
      const text = input.trim();
      if (!text || !user) return;
      const r = respond(text, user.family);
      const now = new Date();
      const today = activitiesForDay(data.activities, todayStr(now)).filter((a) => !a.done);
      let key = r.replyKey;
      const vars: Record<string, string | number> = {
        time: formatTime(now, lang),
        date: formatDate(now, lang),
        name: r.call?.name ?? r.addMedicine?.name ?? "",
      };
      if (r.intent === "activities") {
        if (today.length === 0) key = "resp_noActivities";
        vars["count"] = today.length;
        vars["list"] = today.map((a) => `${a.title} (${formatHHMM(a.time, lang)})`).join(", ");
      }
      if (r.addMedicine) {
        addMedicine({ name: r.addMedicine.name, time: r.addMedicine.time, date: todayStr(now), frequency: "daily" });
        vars["time"] = formatHHMM(r.addMedicine.time, lang);
      }
      const reply = t(key, vars);
      setHistory((h) => [...h, { id: ++seq, role: "user", text }, { id: ++seq, role: "bot", text: reply, result: r }]);
      setLastReply(reply);
      say(reply);
      const dest = r.navigate;
      if (dest && autoNavigate) window.setTimeout(() => navigate({ to: dest }), 1800);
    },
    [user, data.activities, lang, t, say, navigate, autoNavigate],
  );

  return { history, ask, lastReply, repeat: () => lastReply && say(lastReply), say, voiceNote };
}
