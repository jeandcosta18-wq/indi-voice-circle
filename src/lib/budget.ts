import type { Expense } from "./store";
import type { Lang } from "./i18n";

export function parseRupees(value: string): number | null {
  const text = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const [whole = "0", fraction = ""] = text.split(".");
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(paise) && paise > 0 ? paise : null;
}
export function expenseTotal(expenses: Expense[], period: string): number {
  return expenses.filter((e) => e.date.startsWith(period)).reduce((sum, e) => sum + e.amount, 0);
}
export function formatRupees(paise: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === "en" ? "en-IN" : "hi-IN", { style: "currency", currency: "INR" }).format(paise / 100);
}
