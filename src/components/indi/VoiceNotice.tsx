import { Info } from "lucide-react";
import type { ReactNode } from "react";

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return (
    <p
      role="status"
      className={
        tone === "warn"
          ? "flex gap-2 rounded-xl border-2 border-destructive/40 bg-destructive-soft p-3 text-base text-foreground"
          : "flex gap-2 rounded-xl bg-teal-soft p-3 text-base text-foreground"
      }
    >
      <Info className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
