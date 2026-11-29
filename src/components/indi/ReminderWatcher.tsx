import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { medsForDay, nowHHMM, todayStr } from "@/lib/schedule";
import { speak } from "@/lib/speech";
import { toggleTaken, useCurrent, useT } from "@/lib/store";

/** Simulated in-app reminders: checks every 20s while the app is open. */
export function ReminderWatcher() {
  const { data, lang } = useCurrent();
  const t = useT();
  const shown = useRef(new Set<string>());
  const latest = useRef({ data, lang, t });
  latest.current = { data, lang, t };

  useEffect(() => {
    const check = () => {
      const { data: d, lang: l, t: tr } = latest.current;
      const now = new Date();
      const date = todayStr(now);
      const hhmm = nowHHMM(now);
      for (const m of medsForDay(d.medicines, date)) {
        const key = `${m.id}-${date}-${m.time}`;
        if (m.time !== hhmm || m.takenOn.includes(date) || shown.current.has(key)) continue;
        shown.current.add(key);
        const msg = tr("reminderDue", { name: m.name });
        toast(msg, {
          duration: 60000,
          action: { label: tr("markTaken"), onClick: () => toggleTaken(m.id, date) },
        });
        speak(msg, l);
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification("INDI YOU", { body: msg });
          } catch {
            // some mobile browsers only allow notifications from a service worker
          }
        }
      }
    };
    check();
    const id = window.setInterval(check, 20000);
    return () => window.clearInterval(id);
  }, []);

  return null;
}
