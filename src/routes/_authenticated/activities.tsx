import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Check, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BigButton, Card, Field, SelectInput, TextInput } from "@/components/indi/Field";
import { MicButton } from "@/components/indi/MicButton";
import { PageTitle } from "@/components/indi/PageTitle";
import { Notice } from "@/components/indi/VoiceNotice";
import { useVoiceInput } from "@/hooks/use-voice";
import { activitiesForDay, todayStr, upcomingActivities } from "@/lib/schedule";
import { formatHHMM } from "@/lib/speech";
import {
  ACTIVITY_TYPES,
  deleteActivity,
  saveActivity,
  toggleActivity,
  useCurrent,
  useT,
  type Activity,
  type ActivityType,
} from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/activities")({
  head: () => ({
    meta: [
      { title: "Daily Activities — INDI YOU" },
      { name: "description", content: "Plan appointments, walks, water breaks and family events." },
      { property: "og:title", content: "Daily Activities — INDI YOU" },
      { property: "og:description", content: "Plan appointments, walks, water breaks and family events." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Activities,
});

const GUESS: [ActivityType, RegExp][] = [
  ["doctor", /doctor|dr\.?|appointment|डॉक्टर|दोतोर/i],
  ["walk", /walk|सैर|टहल|चल/i],
  ["water", /water|पानी|उदक/i],
  ["family", /birthday|family|wedding|परिवार|कुटुंब|जन्मदिन/i],
];

function Activities() {
  const t = useT();
  const { data, lang } = useCurrent();
  const today = todayStr();
  const empty = { title: "", type: "personal" as ActivityType, date: today, time: "09:00", done: false };
  const [form, setForm] = useState<Omit<Activity, "id"> & { id?: string }>(empty);
  const [err, setErr] = useState("");
  const v = useVoiceInput(lang, (txt) => {
    const title = txt.replace(/[.।]$/, "");
    const type = GUESS.find(([, re]) => re.test(title))?.[0] ?? "personal";
    setForm((f) => ({ ...f, title, type }));
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setErr(t("required"));
    saveActivity({ ...form, title: form.title.trim() });
    toast.success(t("saved"));
    setForm(empty);
    setErr("");
  };

  const todays = activitiesForDay(data.activities, today);
  const later = upcomingActivities(data.activities, today);

  const row = (a: Activity) => (
    <li key={a.id} className="rounded-xl border-2 border-border bg-card p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <p className={cn("text-xl font-bold", a.done && "line-through opacity-60")}>{a.title}</p>
          <p className="text-base text-muted-foreground">
            {t(`type_${a.type}`)} · {a.date === today ? t("today") : a.date} · {formatHHMM(a.time, lang)}
          </p>
        </div>
        <BigButton variant={a.done ? "outline" : "teal"} className="min-h-12 text-base" onClick={() => toggleActivity(a.id)}>
          {a.done ? t("undo") : <><Check /> {t("markDone")}</>}
        </BigButton>
      </div>
      <div className="mt-2 flex gap-2">
        <button onClick={() => setForm(a)} className="inline-flex min-h-12 items-center gap-1 rounded-xl border-2 border-primary px-3 font-bold text-primary">
          <Pencil className="size-5" /> {t("edit")}
        </button>
        <button onClick={() => deleteActivity(a.id)} className="inline-flex min-h-12 items-center gap-1 rounded-xl border-2 border-destructive px-3 font-bold text-destructive">
          <Trash2 className="size-5" /> {t("delete")}
        </button>
      </div>
    </li>
  );

  return (
    <>
      <PageTitle icon={CalendarCheck} title={t("activities")} />
      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t("todayActivities")}</h2>
        {todays.length === 0 && <p className="text-lg text-muted-foreground">{t("noActivities")}</p>}
        <ul className="space-y-2">{todays.map(row)}</ul>
      </Card>

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-2xl font-bold">{form.id ? t("updateActivity") : t("addActivity")}</h2>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
            <Field label={t("activityTitle")} error={err || undefined}>
              <TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <MicButton size="md" listening={v.listening} onClick={v.toggle} label={t("tapToSpeak")} />
          </div>
          {v.error && <Notice tone="warn">{t(v.error)}</Notice>}
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t("activityType")}>
              <SelectInput value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ActivityType })}>
                {ACTIVITY_TYPES.map((ty) => (
                  <option key={ty} value={ty}>
                    {t(`type_${ty}`)}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label={t("date")}>
              <TextInput type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </Field>
            <Field label={t("time")}>
              <TextInput type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
            </Field>
          </div>
          <div className="flex flex-wrap gap-2">
            <BigButton type="submit" className="grow">
              <Plus /> {form.id ? t("save") : t("addActivity")}
            </BigButton>
            {form.id && (
              <BigButton variant="outline" onClick={() => setForm(empty)}>
                {t("cancel")}
              </BigButton>
            )}
          </div>
        </form>
      </Card>

      {later.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-2xl font-bold">{t("upcoming")}</h2>
          <ul className="space-y-2">{later.map(row)}</ul>
        </Card>
      )}
    </>
  );
}
