import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Save, Trash2, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BigButton, Field, SelectInput, TextInput } from "@/components/indi/Field";
import { PageTitle } from "@/components/indi/PageTitle";
import { expenseTotal, formatRupees, parseRupees } from "@/lib/budget";
import { todayStr } from "@/lib/schedule";
import { deleteExpense, EXPENSE_CATEGORIES, saveExpense, setMonthlyBudget, useCurrent, useT, type Expense, type ExpenseCategory } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/budget")({
  head: () => ({ meta: [
    { title: "Budget & Spending — INDI YOU" },
    { name: "description", content: "Track daily expenses, monthly spending and your personal budget in rupees." },
    { property: "og:title", content: "Budget & Spending — INDI YOU" },
    { property: "og:description", content: "Record expenses and see how much you have spent this month." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Budget,
});

function Budget() {
  const t = useT();
  const { data, lang } = useCurrent();
  const today = todayStr();
  const [month, setMonth] = useState(today.slice(0, 7));
  const empty = { title: "", amount: "", category: "other" as ExpenseCategory, date: today };
  const [form, setForm] = useState<typeof empty & { id?: string }>(empty);
  const [error, setError] = useState("");
  const [budgetValue, setBudgetValue] = useState(data.monthlyBudget ? String(data.monthlyBudget / 100) : "");
  const [budgetError, setBudgetError] = useState("");
  const expenses = data.expenses ?? [];
  const monthTotal = expenseTotal(expenses, month);
  const remaining = (data.monthlyBudget ?? 0) - monthTotal;
  const rows = expenses.filter((e) => e.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const money = (value: number) => formatRupees(value, lang);
  const edit = (expense: Expense) => {
    setForm({ ...expense, amount: String(expense.amount / 100) });
    setError("");
  };

  return <>
    <PageTitle icon={Wallet} title={t("budget")} />
    <Field label={t("month")}>
      <TextInput type="month" value={month} onChange={(e) => { if (e.target.value) setMonth(e.target.value); }} />
    </Field>
    <section className="grid grid-cols-2 gap-3 border-y-2 border-border py-5">
      <div className="min-w-0"><p className="text-lg text-muted-foreground">{t("spentMonth")}</p><p className="break-words text-2xl font-bold text-primary">{money(monthTotal)}</p></div>
      <div className="min-w-0"><p className="text-lg text-muted-foreground">{t("spentToday")}</p><p className="break-words text-2xl font-bold text-accent">{money(expenseTotal(expenses, today))}</p></div>
      <div className="col-span-2 min-w-0">
        <p className="text-lg text-muted-foreground">{data.monthlyBudget ? t(remaining < 0 ? "overBudget" : "remainingBudget") : t("noBudget")}</p>
        {!!data.monthlyBudget && <p className="break-words text-2xl font-bold">{money(Math.abs(remaining))}</p>}
      </div>
    </section>
    <form className="space-y-3 border-b-2 border-border pb-5" onSubmit={(e) => {
      e.preventDefault();
      const amount = budgetValue.trim() === "" || budgetValue.trim() === "0" ? 0 : parseRupees(budgetValue);
      if (amount === null) return setBudgetError(t("invalidAmount"));
      setMonthlyBudget(amount); setBudgetError(""); toast.success(t("saved"));
    }}>
      <Field label={t("monthlyBudget")} error={budgetError || undefined}>
        <TextInput inputMode="decimal" value={budgetValue} onChange={(e) => setBudgetValue(e.target.value)} />
      </Field>
      <BigButton type="submit" variant="outline"><Save />{t("save")}</BigButton>
    </form>
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      if (!form.title.trim()) return setError(t("required"));
      const amount = parseRupees(form.amount);
      if (amount === null) return setError(t("invalidAmount"));
      saveExpense({ ...form, amount }); setMonth(form.date.slice(0, 7)); setForm(empty); setError(""); toast.success(t("saved"));
    }}>
      <h2 className="text-2xl font-bold">{t(form.id ? "editExpense" : "addExpense")}</h2>
      <Field label={t("expenseTitle")}><TextInput required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("amount")} error={error || undefined}><TextInput inputMode="decimal" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
        <Field label={t("date")}><TextInput type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
      </div>
      <Field label={t("category")}><SelectInput value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })}>
        {EXPENSE_CATEGORIES.map((category) => <option key={category} value={category}>{t(`cat_${category}`)}</option>)}
      </SelectInput></Field>
      <div className="flex flex-wrap gap-2">
        <BigButton type="submit"><Plus />{t(form.id ? "save" : "addExpense")}</BigButton>
        {form.id && <BigButton variant="outline" onClick={() => { setForm(empty); setError(""); }}>{t("cancel")}</BigButton>}
      </div>
    </form>
    <section className="space-y-3 border-t-2 border-border pt-5">
      <h2 className="text-2xl font-bold">{t("expenses")}</h2>
      {rows.length === 0 && <p className="text-lg text-muted-foreground">{t("noExpenses")}</p>}
      <ul className="space-y-3">{rows.map((expense) => <li key={expense.id} className="rounded-lg border-2 border-border bg-card p-4">
        <div className="flex flex-wrap justify-between gap-2"><p className="min-w-0 break-words text-xl font-bold">{expense.title}</p><p className="break-words text-xl font-bold text-primary">{money(expense.amount)}</p></div>
        <p className="text-lg text-muted-foreground">{expense.date} · {t(`cat_${expense.category}`)}</p>
        <div className="mt-3 flex gap-2">
          <BigButton variant="outline" aria-label={`${t("edit")} ${expense.title}`} title={t("edit")} onClick={() => edit(expense)} className="size-14 p-0"><Pencil /></BigButton>
          <BigButton variant="outline" aria-label={`${t("delete")} ${expense.title}`} title={t("delete")} onClick={() => deleteExpense(expense.id)} className="size-14 p-0"><Trash2 /></BigButton>
        </div>
      </li>)}</ul>
    </section>
  </>;
}