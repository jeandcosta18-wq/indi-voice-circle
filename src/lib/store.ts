// Prototype data layer: everything lives in this browser's localStorage. Demo-only, not secure auth.
import { useSyncExternalStore } from "react";
import { isLang, translate, type Lang, type TKey } from "./i18n";
import { todayStr } from "./schedule";

export type Relation = "son" | "daughter" | "husband" | "wife" | "brother" | "sister" | "relative" | "other";
export const RELATIONS: Relation[] = ["son", "daughter", "husband", "wife", "brother", "sister", "relative", "other"];

export interface FamilyMember {
  id: string;
  name: string;
  phone: string;
  relation: Relation;
  emergency: boolean;
}
export interface User {
  id: string;
  name: string;
  age: number;
  phone: string;
  lang: Lang;
  family: FamilyMember[];
}
export type Frequency = "once" | "daily" | "weekly";
export interface Medicine {
  id: string;
  name: string;
  time: string; // HH:MM
  date: string; // YYYY-MM-DD start date
  frequency: Frequency;
  takenOn: string[]; // dates taken
}
export type ActivityType = "doctor" | "walk" | "water" | "family" | "personal";
export const ACTIVITY_TYPES: ActivityType[] = ["doctor", "walk", "water", "family", "personal"];
export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  date: string;
  time: string;
  done: boolean;
}
export type ExpenseCategory = "health" | "food" | "travel" | "home" | "other";
export const EXPENSE_CATEGORIES: ExpenseCategory[] = ["health", "food", "travel", "home", "other"];
export interface Expense {
  id: string;
  title: string;
  amount: number; // integer paise
  date: string;
  category: ExpenseCategory;
}
export interface UserData {
  expenses?: Expense[]; // optional for existing saved profiles
  monthlyBudget?: number; // integer paise
  medicines: Medicine[];
  activities: Activity[];
}
export interface AppState {
  users: User[];
  sessionUserId: string | null;
  prefLang: Lang;
  data: Record<string, UserData>;
  kokOverrides: Record<string, string>;
}

const KEY = "indiyou:v1";
const EMPTY: AppState = { users: [], sessionUserId: null, prefLang: "en", data: {}, kokOverrides: {} };
const EMPTY_DATA: UserData = { medicines: [], activities: [] };

let state: AppState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      state = { ...EMPTY, ...parsed, prefLang: isLang(parsed.prefLang) ? parsed.prefLang : "en" };
    }
  } catch {
    state = EMPTY;
  }
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function setState(fn: (s: AppState) => AppState) {
  load();
  state = fn(state);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: keep in memory
  }
  listeners.forEach((l) => l());
}

export function useAppState(): AppState {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => EMPTY,
  );
}

export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function useCurrent() {
  const s = useAppState();
  const user = s.users.find((u) => u.id === s.sessionUserId) ?? null;
  const data = (user && s.data[user.id]) || EMPTY_DATA;
  const lang: Lang = user?.lang ?? s.prefLang;
  return { user, data, lang, state: s };
}

export function useT() {
  const { lang, state: s } = useCurrent();
  return (key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars, s.kokOverrides);
}

// ---------- auth (demo) ----------
const digits = (p: string) => p.replace(/\D/g, "");

export function findUser(query: string): User | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  const d = digits(q);
  return state.users.find(
    (u) => u.name.trim().toLowerCase() === q || (d.length >= 6 && digits(u.phone).endsWith(d.slice(-10))),
  );
}

export function login(query: string): boolean {
  load();
  const u = findUser(query);
  if (!u) return false;
  setState((s) => ({ ...s, sessionUserId: u.id }));
  return true;
}

export function logout() {
  setState((s) => ({ ...s, sessionUserId: null }));
}

export function registerUser(u: Omit<User, "id">): User {
  const user: User = { ...u, id: uid() };
  setState((s) => ({
    ...s,
    users: [...s.users, user],
    sessionUserId: user.id,
    prefLang: user.lang,
    data: { ...s.data, [user.id]: { medicines: [], activities: [] } },
  }));
  return user;
}

export const DEMO_ID = "demo-user";

function addDays(date: string, n: number) {
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + n);
  return todayStr(d);
}

/** Logs in the demo senior. Creates sample data only if the demo account doesn't exist yet. */
export function demoLogin(lang: Lang) {
  load();
  const exists = state.users.some((u) => u.id === DEMO_ID);
  if (exists) {
    setState((s) => ({ ...s, sessionUserId: DEMO_ID }));
    return;
  }
  const t = todayStr();
  const user: User = {
    id: DEMO_ID,
    name: "Shanti Naik",
    age: 72,
    phone: "9800000001",
    lang,
    family: [
      { id: uid(), name: "Priya Naik", phone: "9800000002", relation: "daughter", emergency: true },
      { id: uid(), name: "Rohan Naik", phone: "9800000003", relation: "son", emergency: true },
      { id: uid(), name: "Anil Naik", phone: "9800000004", relation: "brother", emergency: false },
    ],
  };
  const data: UserData = {
    medicines: [
      { id: uid(), name: "Vitamin D", time: "08:00", date: t, frequency: "daily", takenOn: [] },
      { id: uid(), name: "BP tablet", time: "13:30", date: t, frequency: "daily", takenOn: [] },
      { id: uid(), name: "Calcium", time: "20:00", date: t, frequency: "daily", takenOn: [] },
    ],
    activities: [
      { id: uid(), title: "Morning walk", type: "walk", date: t, time: "07:00", done: false },
      { id: uid(), title: "Drink a glass of water", type: "water", date: t, time: "11:00", done: false },
      { id: uid(), title: "Dr. Kamat check-up", type: "doctor", date: t, time: "17:00", done: false },
      { id: uid(), title: "Grandson's birthday", type: "family", date: addDays(t, 2), time: "18:30", done: false },
    ],
  };
  setState((s) => ({
    ...s,
    users: [...s.users, user],
    sessionUserId: DEMO_ID,
    data: { ...s.data, [DEMO_ID]: data },
  }));
}

// ---------- profile ----------
function updateCurrentUser(fn: (u: User) => User) {
  setState((s) => ({
    ...s,
    users: s.users.map((u) => (u.id === s.sessionUserId ? fn(u) : u)),
  }));
}
export function updateProfile(patch: Partial<Omit<User, "id" | "family">>) {
  updateCurrentUser((u) => ({ ...u, ...patch }));
  if (patch.lang) setState((s) => ({ ...s, prefLang: patch.lang ?? s.prefLang }));
}
export function setLanguage(lang: Lang) {
  setState((s) =>
    s.sessionUserId
      ? { ...s, prefLang: lang, users: s.users.map((u) => (u.id === s.sessionUserId ? { ...u, lang } : u)) }
      : { ...s, prefLang: lang },
  );
}
export function saveFamilyMember(m: FamilyMember) {
  updateCurrentUser((u) => ({
    ...u,
    family: u.family.some((f) => f.id === m.id) ? u.family.map((f) => (f.id === m.id ? m : f)) : [...u.family, m],
  }));
}
export function deleteFamilyMember(id: string) {
  updateCurrentUser((u) => ({ ...u, family: u.family.filter((f) => f.id !== id) }));
}
export function setKokOverrides(o: Record<string, string>) {
  setState((s) => ({ ...s, kokOverrides: o }));
}

// ---------- medicines & activities ----------
function updateData(fn: (d: UserData) => UserData) {
  setState((s) => {
    if (!s.sessionUserId) return s;
    const d = s.data[s.sessionUserId] ?? EMPTY_DATA;
    return { ...s, data: { ...s.data, [s.sessionUserId]: fn(d) } };
  });
}
export function addMedicine(m: Omit<Medicine, "id" | "takenOn">) {
  updateData((d) => ({ ...d, medicines: [...d.medicines, { ...m, id: uid(), takenOn: [] }] }));
}
export function deleteMedicine(id: string) {
  updateData((d) => ({ ...d, medicines: d.medicines.filter((m) => m.id !== id) }));
}
export function toggleTaken(id: string, date: string) {
  updateData((d) => ({
    ...d,
    medicines: d.medicines.map((m) =>
      m.id !== id
        ? m
        : { ...m, takenOn: m.takenOn.includes(date) ? m.takenOn.filter((x) => x !== date) : [...m.takenOn, date] },
    ),
  }));
}
export function saveActivity(a: Omit<Activity, "id"> & { id?: string }) {
  updateData((d) => {
    if (a.id && d.activities.some((x) => x.id === a.id)) {
      const id = a.id;
      return { ...d, activities: d.activities.map((x) => (x.id === id ? { ...a, id } : x)) };
    }
    return { ...d, activities: [...d.activities, { ...a, id: uid() }] };
  });
}
export function deleteActivity(id: string) {
  updateData((d) => ({ ...d, activities: d.activities.filter((a) => a.id !== id) }));
}
export function toggleActivity(id: string) {
  updateData((d) => ({ ...d, activities: d.activities.map((a) => (a.id === id ? { ...a, done: !a.done } : a)) }));
}

// ---------- spending ----------
export function saveExpense(expense: Omit<Expense, "id"> & { id?: string }) {
  if (!expense.title.trim() || !Number.isSafeInteger(expense.amount) || expense.amount <= 0) return;
  updateData((d) => {
    const expenses = d.expenses ?? [];
    const saved: Expense = { ...expense, title: expense.title.trim(), id: expense.id ?? uid() };
    return { ...d, expenses: expenses.some((e) => e.id === saved.id)
      ? expenses.map((e) => e.id === saved.id ? saved : e) : [...expenses, saved] };
  });
}
export function deleteExpense(id: string) {
  updateData((d) => ({ ...d, expenses: (d.expenses ?? []).filter((e) => e.id !== id) }));
}
export function setMonthlyBudget(amount: number) {
  if (!Number.isSafeInteger(amount) || amount < 0) return;
  updateData((d) => ({ ...d, monthlyBudget: amount }));
}
