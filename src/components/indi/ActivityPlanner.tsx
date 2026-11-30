import { CalendarCheck, Stethoscope, Check, Pencil, Plus, Trash2 } from "lucide-react";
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

const GUESS: [ActivityType, RegExp][] = [
  ["doctor", /doctor|dr\.?|appointment|डॉक्टर|दोतोर/i],
  ["walk", /walk|सैर|टहल|चल/i],
  ["water", /water|पानी|उदक/i],
  ["family", /birthday|family|wedding|परिवार|कुटुंब|जन्मदिन/i],
];

export function ActivityPlanner({ doctorOnly = false }: { doctorOnly?: boolean }) {
  const t = useT();
  const { data, lang } = useCurrent();
  const today = todayStr();
  const empty = { title: "", type: (doctorOnly ? "doctor" : "personal") as ActivityType, date: today, time: "09:00", done: false };
  const [form, setForm] = useState<Omit<Activity, "id"> & { id?: string }>(empty);
  const [err, setErr] = useState("");
  const v = useVoiceInput(lang, (txt) => {
    const title = txt.replace(/[.।]$/, "");
    const type = doctorOnly ? "doctor" : GUESS.find(([, re]) => re.test(title))?.[0] ?? "personal";
    setForm((f) => ({ ...f, title, type }));
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setErr(t("required"));
    saveActivity({ ...form, title: form.title.trim() });
    toast.success(t(doctorOnly ? "appointmentSaved" : "saved"));
    setForm(empty);
    setErr("");
  };

  const list = doctorOnly ? data.activities.filter((a) => a.type === "doctor") : data.activities;
  const todays = activitiesForDay(list, today);
  const later = upcomingActivities(list, today);

  const row = (a: Activity) => (
    <li key={a.id} className="rounded-xl border-2 border-border bg-card p-3">
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <p className={cn("break-words text-xl font-bold", a.done && "line-through opacity-60")}>{a.title}</p>
          <p className="text-base text-muted-foreground">
            {t(`type_${a.type}`)} · {a.date === today ? t("today") : a.date} · {formatHHMM(a.time, lang)}
          </p>
        </div>
        <BigButton variant={a.done ? "outline" : "teal"} className="min-h-12 text-base" onClick={() => toggleActivity(a.id)}>
          {a.done ? t("undo") : <><Check /> {t("markDone")}</>}
        </BigButton>
      </div>
      <div className="mt-2 flex gap-2">
        <BigButton variant="outline" onClick={() => setForm(a)}>
          <Pencil className="size-5" /> {t("edit")}
        </BigButton>
        <BigButton variant="outline" onClick={() => deleteActivity(a.id)}>
          <Trash2 className="size-5" /> {t("delete")}
        </BigButton>
      </div>
    </li>
  );

  return (
    <>
      <PageTitle icon={doctorOnly ? Stethoscope : CalendarCheck} title={t(doctorOnly ? "appointments" : "activities")} />
      {doctorOnly && <Notice>{t("appointmentNote")}</Notice>}
      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t(doctorOnly ? "todayAppointments" : "todayActivities")}</h2>
        {todays.length === 0 && <p className="text-lg text-muted-foreground">{t(doctorOnly ? "noAppointments" : "noActivities")}</p>}
        <ul className="space-y-2">{todays.map(row)}</ul>
      </Card>

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-2xl font-bold">{form.id ? t(doctorOnly ? "updateAppointment" : "updateActivity") : t(doctorOnly ? "addAppointment" : "addActivity")}</h2>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
            <Field label={t(doctorOnly ? "doctorName" : "activityTitle")} error={err || undefined}>
              <TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <MicButton size="md" listening={v.listening} onClick={v.toggle} label={t("tapToSpeak")} />
          </div>
          {v.error && <Notice tone="warn">{t(v.error)}</Notice>}
          <div className="grid gap-3 sm:grid-cols-3">
            {!doctorOnly && <Field label={t("activityType")}>
              <SelectInput value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ActivityType })}>
                {ACTIVITY_TYPES.map((ty) => (
                  <option key={ty} value={ty}>
                    {t(`type_${ty}`)}
                  </option>
                ))}
              </SelectInput>
            </Field>}
            <Field label={t("date")}>
              <TextInput type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </Field>
            <Field label={t("time")}>
              <TextInput type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
            </Field>
          </div>
          <div className="flex flex-wrap gap-2">
            <BigButton type="submit" className="grow">
              <Plus /> {form.id ? t("save") : t(doctorOnly ? "addAppointment" : "addActivity")}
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
