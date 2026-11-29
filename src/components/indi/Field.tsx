import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const inputCls =
  "h-14 w-full rounded-xl border-2 border-input bg-card px-4 text-lg text-foreground outline-hidden focus:border-primary focus:ring-4 focus:ring-ring/20";

export function Field({ label, error, children }: { label: string; error?: string | undefined; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-lg font-semibold">{label}</span>
      {children}
      {error && <span className="block text-base font-semibold text-destructive">{error}</span>}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputCls, props.className)} />;
}

export function BigButton({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "danger" | "teal" }) {
  const v = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    teal: "bg-accent text-accent-foreground hover:bg-accent/90",
    danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    outline: "border-2 border-primary bg-card text-primary hover:bg-secondary",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex min-h-14 items-center justify-center gap-2 rounded-xl px-5 text-lg font-bold outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-50 [&_svg]:size-6 [&_svg]:shrink-0",
        v,
        className,
      )}
    />
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-2xl border-2 border-border bg-card p-4 sm:p-5", className)}>{children}</section>;
}
