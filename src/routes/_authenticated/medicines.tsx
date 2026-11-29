import { createFileRoute } from "@tanstack/react-router";
import { Check, Pill, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BigButton, Card, Field, SelectInput, TextInput } from "@/components/indi/Field";
import { MicButton } from "@/components/indi/MicButton";
import { PageTitle } from "@/components/indi/PageTitle";
import { Notice } from "@/components/indi/VoiceNotice";
import { useVoiceInput } from "@/hooks/use-voice";
import { medsForDay, todayStr } from "@/lib/schedule";
import { formatHHMM, speak } from "@/lib/speech";
import { addMedicine, deleteMedicine, toggleTaken, useCurrent, useT, type Frequency } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/medicines")({
  head: () => ({
    meta: [
      { title: "Medicine Reminders — INDI YOU" },
      { name: "description", content: "Add medicine reminders and mark them as taken." },
      { property: "og:title", content: "Medicine Reminders — INDI YOU" },
      { property: "og:description", content: "Add medicine reminders and mark them as taken." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Medicines,
});

const FREQS: Frequency[] = ["once", "daily", "weekly"];

function Medicines() {
  const t = useT();
  const { data, lang } = useCurrent();
  const today = todayStr();
  const [name, setName] = useState("");
  const [time, setTime] = useState("08:00");
  const [date, setDate] = useState(today);
  const [freq, setFreq] = useState<Frequency>("daily");
  const [err, setErr] = useState("");
  const v = useVoiceInput(lang, (txt) => setName(txt.replace(/[.।]$/, "")));

  const todays = medsForDay(data.medicines, today);
  const completed = data.medicines
    .flatMap((m) => m.takenOn.map((d) => ({ m, d })))
    .sort((a, b) => b.d.localeCompare(a.d))
    .slice(0, 20);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr(t("required"));
    addMedicine({ name: name.trim(), time, date, frequency: freq });
    const msg = t("reminderSaved", { name: name.trim(), time: formatHHMM(time, lang) });
    toast.success(msg);
    speak(msg, lang);
    setName("");
    setErr("");
  };

  return (
    <>
      <PageTitle icon={Pill} title={t("medicines")} tone="teal" />
      <Notice>{t("noMedAdvice")}</Notice>

      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t("upcomingMeds")}</h2>
        {todays.length === 0 && <p className="text-lg text-muted-foreground">{t("noMeds")}</p>}
        <ul className="space-y-2">
          {todays.map((m) => {
            const taken = m.takenOn.includes(today);
            return (
              <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted p-3">
                <div className="min-w-0">
                  <p className={cn("truncate text-xl font-bold", taken && "line-through opacity-60")}>{m.name}</p>
                  <p className="text-lg text-muted-foreground">
                    {formatHHMM(m.time, lang)} · {t(`freq_${m.frequency}`)}
                  </p>
                </div>
                <BigButton variant={taken ? "outline" : "teal"} className="min-h-12 text-base" onClick={() => toggleTaken(m.id, today)}>
                  {taken ? t("undo") : <><Check /> {t("markTaken")}</>}
                </BigButton>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-2xl font-bold">{t("addMedicine")}</h2>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
            <Field label={t("medName")} error={err || undefined}>
              <TextInput value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <MicButton size="md" listening={v.listening} onClick={v.toggle} label={t("speakName")} />
          </div>
          {v.error && <Notice tone="warn">{t(v.error)}</Notice>}
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t("time")}>
              <TextInput type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </Field>
            <Field label={t("date")}>
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </Field>
            <Field label={t("frequency")}>
              <SelectInput value={freq} onChange={(e) => setFreq(e.target.value as Frequency)}>
                {FREQS.map((f) => (
                  <option key={f} value={f}>
                    {t(`freq_${f}`)}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <BigButton type="submit" className="w-full">
            <Plus /> {t("addMedicine")}
          </BigButton>
        </form>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t("allReminders")}</h2>
        <ul className="space-y-2">
          {data.medicines.map((m) => (
            <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border-2 border-border p-3">
              <div className="min-w-0">
                <p className="truncate text-lg font-bold">{m.name}</p>
                <p className="text-base text-muted-foreground">
                  {formatHHMM(m.time, lang)} · {t(`freq_${m.frequency}`)} · {m.date}
                </p>
              </div>
              <button onClick={() => deleteMedicine(m.id)} aria-label={`${t("delete")} ${m.name}`} className="inline-flex size-12 items-center justify-center rounded-xl border-2 border-destructive text-destructive">
                <Trash2 className="size-6" />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {completed.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-2xl font-bold">{t("completed")}</h2>
          <ul className="space-y-1 text-lg">
            {completed.map(({ m, d }) => (
              <li key={m.id + d} className="flex gap-2">
                <Check className="mt-1 size-5 shrink-0 text-success" /> {m.name} — {d}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Notice>{t("bgNote")}</Notice>
    </>
  );
}
