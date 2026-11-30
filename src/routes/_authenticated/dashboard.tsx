import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, HeartHandshake, MessageCircle, Phone, Pill, Siren, Stethoscope, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { Card } from "@/components/indi/Field";
import { VoicePanel } from "@/components/indi/VoicePanel";
import { LANGS } from "@/lib/i18n";
import { expenseTotal, formatRupees } from "@/lib/budget";
import { activitiesForDay, medsForDay, todayStr } from "@/lib/schedule";
import { formatDate, formatHHMM, formatTime } from "@/lib/speech";
import { toggleTaken, useCurrent, useT } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Home — INDI YOU" },
      { name: "description", content: "Your INDI YOU home: voice assistant, medicines, activities and family." },
      { property: "og:title", content: "Home — INDI YOU" },
      { property: "og:description", content: "Your INDI YOU home screen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

const TILES = [
  { to: "/talk", key: "talk", icon: MessageCircle, cls: "bg-primary text-primary-foreground" },
  { to: "/medicines", key: "medicines", icon: Pill, cls: "bg-accent text-accent-foreground" },
  { to: "/emergency", key: "emergency", icon: Siren, cls: "bg-destructive text-destructive-foreground" },
  { to: "/activities", key: "activities", icon: CalendarCheck, cls: "bg-secondary text-secondary-foreground border-2 border-primary/30" },
  { to: "/appointments", key: "appointments", icon: Stethoscope, cls: "bg-secondary text-secondary-foreground border-2 border-primary/30" },
  { to: "/budget", key: "budget", icon: Wallet, cls: "bg-teal-soft text-foreground border-2 border-accent/40" },
  { to: "/family", key: "familyConn", icon: HeartHandshake, cls: "bg-teal-soft text-foreground border-2 border-accent/40" },
] as const;

function Dashboard() {
  const t = useT();
  const { user, data, lang } = useCurrent();
  const now = useNow();
  if (!user) return null;
  const today = todayStr(now);
  const meds = medsForDay(data.medicines, today);
  const acts = activitiesForDay(data.activities, today);
  const emergencyContact = user.family.find((f) => f.emergency) ?? user.family[0];
  const familyContact = user.family.find((f) => f.id !== emergencyContact?.id) ?? emergencyContact;

  return (
    <>
      <section className="rounded-3xl bg-hero p-5 text-primary-foreground shadow-soft">
        <p className="text-lg opacity-90">{formatDate(now, lang)}</p>
        <p className="text-4xl font-bold">{formatTime(now, lang)}</p>
        <h1 className="mt-3 text-2xl font-bold">
          {t("welcomeBack")}, {user.name}
        </h1>
        <p className="text-lg opacity-90">
          {user.age} {t("years")} · {LANGS.find((l) => l.code === lang)?.native}
        </p>
        <p className="mt-3 text-2xl font-semibold">{t("greeting")}</p>
      </section>

      <Card>
        <VoicePanel />
      </Card>

      <nav className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TILES.map(({ to, key, icon: Icon, cls }, i) => (
          <Link
            key={to}
            to={to}
            className={cn(
              "flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center text-xl font-bold shadow-soft",
              cls,
              i === 0 && "col-span-2 sm:col-span-1",
            )}
          >
            <Icon className="size-10" aria-hidden />
            {t(key)}
            {key === "budget" && <span className="text-base font-semibold">{t("spentMonth")}: {formatRupees(expenseTotal(data.expenses ?? [], today.slice(0, 7)), lang)}</span>}
          </Link>
        ))}
      </nav>

      <div className="grid gap-3 sm:grid-cols-2">
        {emergencyContact && (
          <a href={`tel:${emergencyContact.phone}`} className="flex min-h-16 items-center gap-3 rounded-2xl bg-destructive p-4 text-lg font-bold text-destructive-foreground">
            <Siren className="size-7 shrink-0" />
            <span className="min-w-0 truncate">
              {t("call")} {emergencyContact.name}
            </span>
          </a>
        )}
        {familyContact && (
          <a href={`tel:${familyContact.phone}`} className="flex min-h-16 items-center gap-3 rounded-2xl bg-accent p-4 text-lg font-bold text-accent-foreground">
            <Phone className="size-7 shrink-0" />
            <span className="min-w-0 truncate">
              {t("call")} {familyContact.name} ({t(`rel_${familyContact.relation}`)})
            </span>
          </a>
        )}
      </div>

      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t("upcomingMeds")}</h2>
        {meds.length === 0 && <p className="text-lg text-muted-foreground">{t("noMeds")}</p>}
        <ul className="space-y-2">
          {meds.map((m) => {
            const taken = m.takenOn.includes(today);
            return (
              <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted p-3">
                <div className="min-w-0">
                  <p className={cn("truncate text-xl font-bold", taken && "line-through opacity-60")}>{m.name}</p>
                  <p className="text-lg text-muted-foreground">{formatHHMM(m.time, lang)}</p>
                </div>
                <button
                  onClick={() => toggleTaken(m.id, today)}
                  className={cn("min-h-12 rounded-xl px-4 text-base font-bold", taken ? "bg-success text-primary-foreground" : "border-2 border-accent bg-card text-accent")}
                >
                  {taken ? `✓ ${t("taken")}` : t("markTaken")}
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t("todayActivities")}</h2>
        {acts.length === 0 && <p className="text-lg text-muted-foreground">{t("noActivities")}</p>}
        <ul className="space-y-2">
          {acts.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-xl bg-muted p-3 text-lg">
              <span className="w-24 shrink-0 font-bold text-primary">{formatHHMM(a.time, lang)}</span>
              <span className={cn("min-w-0", a.done && "line-through opacity-60")}>{a.title}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
