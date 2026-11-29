import { Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";

export function MicButton({
  listening,
  onClick,
  label,
  size = "lg",
}: {
  listening: boolean;
  onClick: () => void;
  label: string;
  size?: "lg" | "md";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={listening}
      aria-label={label}
      className={cn(
        "flex shrink-0 flex-col items-center justify-center gap-1 rounded-full text-primary-foreground shadow-soft outline-hidden focus-visible:ring-4 focus-visible:ring-ring/50",
        listening ? "bg-destructive ring-8 ring-destructive/25" : "bg-hero",
        size === "lg" ? "size-36" : "size-20",
      )}
    >
      {listening ? (
        <Square className={size === "lg" ? "size-12" : "size-8"} fill="currentColor" />
      ) : (
        <Mic className={size === "lg" ? "size-16" : "size-9"} />
      )}
    </button>
  );
}
