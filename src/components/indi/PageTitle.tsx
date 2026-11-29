import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageTitle({ icon: Icon, title, tone = "primary" }: { icon: LucideIcon; title: string; tone?: "primary" | "danger" | "teal" }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "flex size-14 shrink-0 items-center justify-center rounded-2xl",
          tone === "danger" ? "bg-destructive text-destructive-foreground" : tone === "teal" ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground",
        )}
      >
        <Icon className="size-8" aria-hidden />
      </span>
      <h1 className="min-w-0 text-3xl font-bold">{title}</h1>
    </div>
  );
}
