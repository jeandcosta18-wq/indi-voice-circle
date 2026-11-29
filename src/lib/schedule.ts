import type { Activity, Medicine } from "./store";

export function todayStr(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function nowHHMM(d: Date = new Date()): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function isMedDueOn(m: Medicine, date: string): boolean {
  if (m.frequency === "once") return m.date === date;
  if (date < m.date) return false;
  if (m.frequency === "daily") return true;
  const a = new Date(m.date + "T00:00:00").getDay();
  const b = new Date(date + "T00:00:00").getDay();
  return a === b;
}

export function medsForDay(meds: Medicine[], date: string): Medicine[] {
  return meds.filter((m) => isMedDueOn(m, date)).sort((a, b) => a.time.localeCompare(b.time));
}

export function activitiesForDay(list: Activity[], date: string): Activity[] {
  return list.filter((a) => a.date === date).sort((a, b) => a.time.localeCompare(b.time));
}

export function upcomingActivities(list: Activity[], date: string): Activity[] {
  return list
    .filter((a) => a.date > date)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
