import { describe, expect, it } from "vitest";
import { expenseTotal, parseRupees } from "@/lib/budget";
import type { Expense } from "@/lib/store";

const expenses: Expense[] = [
  { id: "1", title: "Doctor", amount: 50000, date: "2026-11-30", category: "health" },
  { id: "2", title: "Food", amount: 12550, date: "2026-11-29", category: "food" },
  { id: "3", title: "Travel", amount: 8000, date: "2026-10-30", category: "travel" },
];
describe("spending calculations", () => {
  it("calculates only the selected month's spending", () => {
    expect(expenseTotal(expenses, "2026-11")).toBe(62550);
  });
  it("calculates today's spending separately", () => {
    expect(expenseTotal(expenses, "2026-11-30")).toBe(50000);
  });
  it("preserves rupees and paise exactly", () => {
    expect(parseRupees("125.50")).toBe(12550);
    expect(parseRupees("0.29")).toBe(29);
  });
  it("rejects nonpositive, invalid and sub-paise amounts", () => {
    for (const amount of ["0", "-10", "abc", "1.001", "Infinity"]) expect(parseRupees(amount)).toBeNull();
  });
});